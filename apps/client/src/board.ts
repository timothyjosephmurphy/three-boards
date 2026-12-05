import type { Board, PieceKind } from "@three-boards/content";
import type { PlayerView } from "@three-boards/sim";
import { Application, Container, Graphics, Text } from "pixi.js";

const MOSAIC = [0x6d7a55, 0x7a654c, 0x5b6c76, 0x746270, 0x656b52, 0x816c4e, 0x5a6760, 0x6f6254];
const PLAYER = [0x2f7c74, 0xb86a3e];
const UNKNOWN = 0x23262e;
const INK = 0xebe6dc;
const PAPER = 0xe6d7a2;

export interface BoardView {
  destroy(): void;
  draw(view: PlayerView, selected: ReadonlySet<number>): void;
  onPick: ((territoryId: number, button: number) => void) | null;
}

interface Frame {
  scale: number;
  offsetX: number;
  offsetY: number;
  minX: number;
  minY: number;
}

export async function mountBoard(host: HTMLElement, board: Board): Promise<BoardView> {
  const app = new Application();
  await app.init({
    resizeTo: host,
    background: 0x101216,
    antialias: true,
    preference: "webgl",
    autoDensity: true,
    resolution: Math.min(window.devicePixelRatio || 1, 2),
  });
  host.appendChild(app.canvas);
  const root = new Container();
  app.stage.addChild(root);

  let zoom = 1;
  let panX = 0;
  let panY = 0;
  let frame: Frame = fit(board, app.screen.width, app.screen.height, zoom, panX, panY);
  let latestView: PlayerView | null = null;
  let latestSelected: ReadonlySet<number> = new Set();

  const paint = () => {
    frame = fit(board, app.screen.width, app.screen.height, zoom, panX, panY);
    if (!latestView) return;
    drawBoard(root, board, latestView, latestSelected, frame);
  };

  const onWheel = (event: WheelEvent) => {
    event.preventDefault();
    const next = zoom * (event.deltaY > 0 ? 0.92 : 1.08);
    zoom = Math.min(2.8, Math.max(0.7, next));
    paint();
  };
  app.canvas.addEventListener("wheel", onWheel, { passive: false });

  let drag: { x: number; y: number; panX: number; panY: number; moved: boolean } | null = null;
  const onDown = (event: PointerEvent) => {
    drag = { x: event.clientX, y: event.clientY, panX, panY, moved: false };
    app.canvas.setPointerCapture(event.pointerId);
  };
  const onMove = (event: PointerEvent) => {
    if (!drag) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (dx * dx + dy * dy > 16) drag.moved = true;
    if (!drag.moved) return;
    panX = drag.panX + dx;
    panY = drag.panY + dy;
    paint();
  };
  app.canvas.addEventListener("pointerdown", onDown);
  app.canvas.addEventListener("pointermove", onMove);
  app.canvas.addEventListener("pointercancel", () => {
    drag = null;
  });
  app.canvas.addEventListener("contextmenu", (event) => event.preventDefault());

  const api: BoardView = {
    onPick: null,
    draw(view, selected) {
      latestView = view;
      latestSelected = selected;
      paint();
    },
    destroy() {
      app.canvas.removeEventListener("wheel", onWheel);
      app.canvas.removeEventListener("pointerdown", onDown);
      app.canvas.removeEventListener("pointermove", onMove);
      app.canvas.removeEventListener("pointerup", onUp);
      app.destroy(true, { children: true });
    },
  };
  const onUp = (event: PointerEvent) => {
    if (!drag) return;
    const moved = drag.moved;
    drag = null;
    if (moved || event.button > 2) return;
    const id = hitTest(board, frame, event.clientX, event.clientY, app.canvas);
    if (id !== null) api.onPick?.(id, event.button);
  };
  app.canvas.addEventListener("pointerup", onUp);
  return api;
}

function fit(
  board: Board,
  width: number,
  height: number,
  zoom: number,
  panX: number,
  panY: number,
): Frame {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const territory of board.territories) {
    for (const [x, y] of territory.polygon) {
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);
    }
  }
  const pad = 36;
  const fitScale = Math.min((width - pad * 2) / (maxX - minX), (height - pad * 2) / (maxY - minY));
  const scale = fitScale * zoom;
  return {
    scale,
    minX,
    minY,
    offsetX: (width - (maxX - minX) * scale) / 2 + panX,
    offsetY: (height - (maxY - minY) * scale) / 2 + panY,
  };
}

function project(frame: Frame, x: number, y: number): [number, number] {
  return [
    (x - frame.minX) * frame.scale + frame.offsetX,
    (y - frame.minY) * frame.scale + frame.offsetY,
  ];
}

function drawBoard(
  root: Container,
  board: Board,
  view: PlayerView,
  selected: ReadonlySet<number>,
  frame: Frame,
): void {
  for (const child of root.removeChildren()) child.destroy({ children: true });
  const land = new Graphics();
  const marks = new Graphics();
  root.addChild(land);
  root.addChild(marks);

  const pinch = Math.max(0.4, Math.min(1, frame.scale / 1.05));
  const showLabels = frame.scale >= 0.55;
  view.territories.forEach((territory, index) => {
    const shape = board.territories[index];
    if (!shape) return;
    const known = territory.status !== "unknown";
    const base = known ? tintFor(territory.id, territory.owner) : UNKNOWN;
    paintPoly(land, shape.polygon, frame, base, 1);
    if (known && territory.height) {
      for (let layer = 1; layer <= territory.height; layer++) {
        paintPoly(
          land,
          inset(shape.polygon, 1 - layer * 0.16),
          frame,
          lighten(base, 0.08 * layer),
          1,
        );
      }
    }
    land.poly(flat(shape.polygon, frame)).stroke({
      width: selectedHas(view, territory.id, selected) ? 3 : 1.5,
      color: selectedHas(view, territory.id, selected) ? PAPER : 0x12151b,
      alpha: territory.status === "unknown" ? 0.45 : 1,
    });
    if (known) drawPattern(marks, shape.polygon, frame, territory.id);
    const [cx, cy] = centroid(shape.polygon);
    const [sx, sy] = project(frame, cx, cy);
    if (known && territory.site && territory.site !== "none") {
      drawSite(marks, sx, sy - 22 * pinch, territory.site, pinch);
      if (showLabels) {
        const site = new Text({
          text: territory.site,
          style: { fill: INK, fontSize: 10, fontFamily: "Georgia, serif" },
        });
        site.anchor.set(0.5, 1);
        site.position.set(sx, sy - 28 * pinch);
        site.alpha = 0.8;
        root.addChild(site);
      }
    }
    if (showLabels && known && territory.name) {
      const label = new Text({
        text: territory.name,
        style: { fill: INK, fontSize: 13, fontFamily: "Georgia, serif" },
      });
      label.anchor.set(0.5, 0);
      label.position.set(sx, sy + 26);
      label.alpha = territory.status === "stale" ? 0.55 : 0.9;
      root.addChild(label);
    }
    if (territory.status === "visible") {
      drawUnits(marks, sx, sy, territory.units, selected, pinch);
    } else if (territory.status === "stale" && (territory.presence ?? 0) > 0) {
      const ghost = new Text({
        text: `${territory.presence}`,
        style: { fill: 0xc8c2b6, fontSize: 14, fontFamily: "system-ui, sans-serif" },
      });
      ghost.anchor.set(0.5);
      ghost.position.set(sx, sy);
      ghost.alpha = 0.7;
      root.addChild(ghost);
    }
  });
  drawRoutes(marks, board, view, frame);
}

function drawRoutes(g: Graphics, board: Board, view: PlayerView, frame: Frame): void {
  const seen = new Set<string>();
  for (const unit of view.yourUnits) {
    let from = unit.territory;
    for (const step of unit.path) {
      const key = `${from}:${step}`;
      from = step;
      if (seen.has(key)) continue;
      seen.add(key);
      const start = board.territories[Number(key.split(":")[0])];
      const end = board.territories[step];
      if (!start || !end) continue;
      const [x1, y1] = project(frame, ...centroid(start.polygon));
      const [x2, y2] = project(frame, ...centroid(end.polygon));
      g.moveTo(x1, y1).lineTo(x2, y2).stroke({ width: 2, color: PAPER, alpha: 0.8 });
    }
  }
}

function drawUnits(
  g: Graphics,
  sx: number,
  sy: number,
  units: PlayerView["territories"][number]["units"],
  selected: ReadonlySet<number>,
  pinch: number,
): void {
  const columns = Math.min(4, Math.max(1, units.length));
  const gap = 22 * pinch;
  units.forEach((unit, index) => {
    const col = index % columns;
    const row = Math.floor(index / columns);
    const x = sx + (col - (columns - 1) / 2) * gap;
    const y = sy + row * 20 * pinch - 6 * pinch;
    const own = unit.owner === 0;
    token(g, x, y, unit.kind, own, selected.has(unit.id), unit.routed, pinch);
    const ratio = unit.maxHp > 0 ? Math.max(0, unit.hp) / unit.maxHp : 0;
    const bar = 16 * pinch;
    g.rect(x - bar / 2, y + 14 * pinch, bar, 3).fill({ color: 0x1a1c22 });
    g.rect(x - bar / 2, y + 14 * pinch, bar * ratio, 3).fill({ color: own ? 0x8fd0c6 : 0xe2a888 });
  });
}

function token(
  g: Graphics,
  x: number,
  y: number,
  kind: PieceKind,
  own: boolean,
  selected: boolean,
  routed: boolean,
  pinch: number,
): void {
  const fill = routed ? 0xb7b1a6 : own ? 0xe7f4f2 : 0xf8ebe3;
  const stroke = own ? 0x143f3c : 0x6e3418;
  const r = (selected ? 12 : 10) * pinch;
  if (selected) g.circle(x, y, r + 5 * pinch).stroke({ width: 1.5, color: PAPER, alpha: 0.95 });
  if (kind === "levy") {
    g.poly([x, y - r, x + r * 0.92, y + r * 0.78, x - r * 0.92, y + r * 0.78])
      .fill(fill)
      .stroke({ width: 2, color: stroke });
  } else if (kind === "lancer") {
    g.poly([x, y - r * 1.2, x + r * 0.55, y, x, y + r * 1.2, x - r * 0.55, y])
      .fill(fill)
      .stroke({ width: 2, color: stroke });
  } else if (kind === "warden") {
    g.roundRect(x - r * 0.82, y - r * 0.82, r * 1.64, r * 1.64, 2)
      .fill(fill)
      .stroke({ width: 2, color: stroke });
  } else {
    g.circle(x, y, r * 0.78)
      .fill(fill)
      .stroke({ width: 2, color: stroke });
    g.circle(x, y, 2).fill(stroke);
  }
  if (!own) g.circle(x, y, 2).fill({ color: stroke });
}

function drawSite(g: Graphics, x: number, y: number, site: string, pinch: number): void {
  const s = 5 * pinch;
  if (site === "seat") g.rect(x - s, y - s, s * 2, s * 2).stroke({ width: 1.5, color: PAPER });
  else if (site === "works") {
    g.poly([x, y - s * 1.2, x + s * 1.2, y + s, x - s * 1.2, y + s]).fill({
      color: PAPER,
      alpha: 0.85,
    });
  } else if (site === "shrine") g.circle(x, y, s * 0.8).fill({ color: PAPER, alpha: 0.85 });
  else if (site === "archive")
    g.rect(x - s * 1.2, y - s * 0.8, s * 2.4, s * 1.6).fill({ color: PAPER, alpha: 0.75 });
  else g.poly([x, y - s, x + s, y, x, y + s, x - s, y]).stroke({ width: 1.5, color: PAPER });
}

function drawPattern(g: Graphics, polygon: [number, number][], frame: Frame, id: number): void {
  const [cx, cy] = centroid(polygon);
  const [x, y] = project(frame, cx, cy);
  const kind = id % 3;
  if (kind === 0) {
    g.circle(x - 8, y - 34, 1.4).fill({ color: 0x121418, alpha: 0.45 });
    g.circle(x, y - 34, 1.4).fill({ color: 0x121418, alpha: 0.45 });
    g.circle(x + 8, y - 34, 1.4).fill({ color: 0x121418, alpha: 0.45 });
  } else if (kind === 1) {
    g.moveTo(x - 10, y - 36)
      .lineTo(x + 10, y - 36)
      .moveTo(x - 7, y - 32)
      .lineTo(x + 7, y - 32)
      .stroke({ width: 1, color: 0x121418, alpha: 0.4 });
  } else {
    g.moveTo(x - 8, y - 30)
      .lineTo(x + 8, y - 38)
      .stroke({ width: 1, color: 0x121418, alpha: 0.4 });
  }
}

function paintPoly(
  g: Graphics,
  polygon: readonly (readonly [number, number])[],
  frame: Frame,
  color: number,
  alpha: number,
): void {
  g.poly(flat(polygon, frame)).fill({ color, alpha });
}

function flat(polygon: readonly (readonly [number, number])[], frame: Frame): number[] {
  const out: number[] = [];
  for (const [x, y] of polygon) {
    const [px, py] = project(frame, x, y);
    out.push(px, py);
  }
  return out;
}

function inset(polygon: readonly (readonly [number, number])[], ratio: number): [number, number][] {
  let cx = 0;
  let cy = 0;
  for (const [x, y] of polygon) {
    cx += x;
    cy += y;
  }
  cx /= polygon.length;
  cy /= polygon.length;
  return polygon.map(([x, y]) => [cx + (x - cx) * ratio, cy + (y - cy) * ratio]);
}

function centroid(polygon: readonly (readonly [number, number])[]): [number, number] {
  let x = 0;
  let y = 0;
  for (const point of polygon) {
    x += point[0];
    y += point[1];
  }
  return [x / polygon.length, y / polygon.length];
}

function tintFor(id: number, owner: number | null): number {
  const mosaic = MOSAIC[id % MOSAIC.length] ?? MOSAIC[0]!;
  if (owner === 0 || owner === 1) return mix(mosaic, PLAYER[owner] ?? mosaic, 0.42);
  return mosaic;
}

function mix(a: number, b: number, t: number): number {
  const channel = (shift: number) => {
    const from = (a >> shift) & 255;
    const to = (b >> shift) & 255;
    return Math.round(from + (to - from) * t);
  };
  return (channel(16) << 16) | (channel(8) << 8) | channel(0);
}

function lighten(color: number, t: number): number {
  return mix(color, 0xf4efe4, t);
}

function selectedHas(view: PlayerView, territory: number, selected: ReadonlySet<number>): boolean {
  return view.yourUnits.some((unit) => unit.territory === territory && selected.has(unit.id));
}

function hitTest(
  board: Board,
  frame: Frame,
  clientX: number,
  clientY: number,
  canvas: HTMLCanvasElement,
): number | null {
  const rect = canvas.getBoundingClientRect();
  const sx = clientX - rect.left;
  const sy = clientY - rect.top;
  const x = (sx - frame.offsetX) / frame.scale + frame.minX;
  const y = (sy - frame.offsetY) / frame.scale + frame.minY;
  for (let i = board.territories.length - 1; i >= 0; i--) {
    const territory = board.territories[i];
    if (territory && pointInPoly(x, y, territory.polygon)) return territory.id;
  }
  return null;
}

function pointInPoly(
  x: number,
  y: number,
  polygon: readonly (readonly [number, number])[],
): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const pi = polygon[i];
    const pj = polygon[j];
    if (!pi || !pj) continue;
    const [xi, yi] = pi;
    const [xj, yj] = pj;
    const intersect = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}
