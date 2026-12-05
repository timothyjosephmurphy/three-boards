// Original game data. CC BY-SA 4.0. See CONTENT-LICENSE.

import type { Board, MapId, SiteKind, Territory } from "./types.js";

export const COLS = 7;
export const ROWS = 5;

const NAMES = [
  "Reed",
  "Cinder",
  "Marl",
  "Thistle",
  "Silt",
  "Copper",
  "Yarrow",
  "Kelp",
  "Quartz",
  "Bramble",
  "Lumen",
  "Pebble",
  "Heather",
  "Flint",
  "Morrow",
  "Sable",
  "Wicket",
  "Harrow",
  "Linnet",
  "Briar",
  "Dune",
  "Cairn",
  "Willow",
  "Moss",
  "Pylon",
  "Amber",
  "Rowan",
  "Nimbus",
  "Tern",
  "Locust",
  "Fallow",
  "Isthmus",
  "Quill",
  "Barrow",
  "Lark",
] as const;

/** Odd-r pointy hex neighbors, even rows then odd rows. */
const NEIGHBOR_DELTAS = [
  [
    [1, 0],
    [0, -1],
    [-1, -1],
    [-1, 0],
    [-1, 1],
    [0, 1],
  ],
  [
    [1, 0],
    [1, -1],
    [0, -1],
    [-1, 0],
    [0, 1],
    [1, 1],
  ],
] as const;

const SIZE = 100;
const SQRT3_NUM = 173205;
const SQRT3_DEN = 100000;

/** Fixed outline for the Ground board. Seeded lands use the match seed. */
const GROUND_JITTER = 1;

const GROUND_SITES: Record<number, SiteKind> = {
  14: "seat",
  20: "seat",
  15: "works",
  19: "works",
  17: "works",
  3: "shrine",
  31: "shrine",
  30: "archive",
  32: "archive",
  1: "veil",
  5: "veil",
};

/** Peaks of the fixed terrace ranges, as territory ids, with their height. */
const GROUND_PEAKS: ReadonlyArray<readonly [number, 0 | 1 | 2 | 3]> = [
  [10, 3],
  [24, 3],
  [16, 2],
  [18, 2],
];

const START_OWNED: Record<number, number> = {
  14: 0,
  15: 0,
  7: 0,
  21: 0,
  20: 1,
  19: 1,
  13: 1,
  27: 1,
};

export function territoryId(col: number, row: number): number {
  return row * COLS + col;
}

export function createBoard(id: MapId, seed: number): Board {
  const jitterSeed = id === "ground" ? GROUND_JITTER : seed >>> 0 || 1;
  const layout = buildLayout(jitterSeed);
  const heights = id === "ground" ? groundHeights() : seededHeights(seed);
  const sites = id === "ground" ? groundSites() : seededSites(seed);
  const territories: Territory[] = layout.map((cell) => {
    const site = sites[cell.id] ?? "none";
    const startOwner = START_OWNED[cell.id] ?? -1;
    return {
      id: cell.id,
      name: NAMES[cell.id] ?? `Plot ${cell.id}`,
      col: cell.col,
      row: cell.row,
      height: heights[cell.id] ?? 0,
      site,
      startOwner,
      seatOf: site === "seat" ? startOwner : null,
      neighbors: cell.neighbors,
      polygon: cell.polygon,
    };
  });
  return { id, seed: seed >>> 0, territories };
}

interface LayoutCell {
  id: number;
  col: number;
  row: number;
  neighbors: number[];
  polygon: [number, number][];
}

function buildLayout(jitterSeed: number): LayoutCell[] {
  const cells: LayoutCell[] = [];
  const raw: [number, number][][] = [];
  const snapped: { x: number; y: number }[] = [];

  const snap = (x: number, y: number): [number, number] => {
    for (const point of snapped) {
      const dx = point.x - x;
      const dy = point.y - y;
      if (dx * dx + dy * dy <= 2.25) return [point.x, point.y];
    }
    const next: [number, number] = [Math.round(x), Math.round(y)];
    snapped.push({ x: next[0], y: next[1] });
    return next;
  };

  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const id = territoryId(col, row);
      const q = col - (row >> 1);
      const r = row;
      const cx = (SIZE * SQRT3_NUM * (2 * q + r)) / (2 * SQRT3_DEN);
      const cy = (SIZE * 3 * r) / 2;
      const corners: [number, number][] = [];
      for (let i = 0; i < 6; i++) {
        const angle = ((60 * i - 30) * Math.PI) / 180;
        corners.push(snap(cx + SIZE * Math.cos(angle), cy + SIZE * Math.sin(angle)));
      }
      raw[id] = corners;
      const neighbors: number[] = [];
      for (const [dc, dr] of NEIGHBOR_DELTAS[row & 1] ?? []) {
        const nc = col + dc;
        const nr = row + dr;
        if (nc >= 0 && nc < COLS && nr >= 0 && nr < ROWS) neighbors.push(territoryId(nc, nr));
      }
      neighbors.sort((a, b) => a - b);
      cells.push({ id, col, row, neighbors, polygon: corners });
    }
  }

  const jitter = new Map<string, [number, number]>();
  for (const corners of raw) {
    if (!corners) continue;
    for (const [x, y] of corners) {
      const key = `${x}:${y}`;
      if (jitter.has(key)) continue;
      const h = mix(x, y, jitterSeed);
      const jx = (h % 29) - 14;
      const jy = ((h >>> 8) % 29) - 14;
      jitter.set(key, [jx, jy]);
    }
  }

  for (const cell of cells) {
    cell.polygon = cell.polygon.map(([x, y]) => {
      const off = jitter.get(`${x}:${y}`) ?? [0, 0];
      return [x + off[0], y + off[1]];
    });
  }
  return cells;
}

function groundHeights(): Array<0 | 1 | 2 | 3> {
  const heights = new Array<0 | 1 | 2 | 3>(COLS * ROWS).fill(0);
  for (const [peak, peakHeight] of GROUND_PEAKS) {
    const dist = distances(peak);
    for (let id = 0; id < dist.length; id++) {
      const next = Math.max(0, peakHeight - (dist[id] ?? 99)) as 0 | 1 | 2 | 3;
      heights[id] = Math.max(heights[id] ?? 0, next) as 0 | 1 | 2 | 3;
    }
  }
  return heights;
}

function groundSites(): Array<SiteKind | undefined> {
  const sites: Array<SiteKind | undefined> = new Array(COLS * ROWS);
  for (const [id, site] of Object.entries(GROUND_SITES)) sites[Number(id)] = site;
  return sites;
}

function seededHeights(seed: number): Array<0 | 1 | 2 | 3> {
  const heights: Array<0 | 1 | 2 | 3> = [];
  let state = seed >>> 0 || 1;
  for (let id = 0; id < COLS * ROWS; id++) {
    state = mulberry(state);
    const roll = state % 100;
    const height: 0 | 1 | 2 | 3 = roll < 45 ? 0 : roll < 75 ? 1 : roll < 92 ? 2 : 3;
    heights.push(height);
  }
  heights[14] = 0;
  heights[20] = 0;
  return heights;
}

function seededSites(seed: number): Array<SiteKind | undefined> {
  const sites: Array<SiteKind | undefined> = new Array(COLS * ROWS);
  sites[14] = "seat";
  sites[15] = "works";
  sites[20] = "seat";
  sites[19] = "works";
  const pool: number[] = [];
  for (let id = 0; id < COLS * ROWS; id++) {
    if (sites[id]) continue;
    if (START_OWNED[id] !== undefined) continue;
    pool.push(id);
  }
  const shuffled = seededShuffle(pool, seed);
  const neutral: SiteKind[] = ["works", "shrine", "shrine", "archive", "archive", "veil", "veil"];
  for (let i = 0; i < neutral.length; i++) {
    const id = shuffled[i];
    if (id === undefined) break;
    sites[id] = neutral[i];
  }
  return sites;
}

function seededShuffle(ids: number[], seed: number): number[] {
  const copy = [...ids];
  let state = (seed ^ 0x9e3779b9) >>> 0 || 1;
  for (let i = copy.length - 1; i > 0; i--) {
    state = mulberry(state);
    const j = state % (i + 1);
    const a = copy[i] ?? 0;
    const b = copy[j] ?? 0;
    copy[i] = b;
    copy[j] = a;
  }
  return copy;
}

function distances(origin: number): number[] {
  const dist = new Array<number>(COLS * ROWS).fill(-1);
  const queue = [origin];
  dist[origin] = 0;
  for (let i = 0; i < queue.length; i++) {
    const current = queue[i] ?? 0;
    const row = Math.floor(current / COLS);
    const col = current % COLS;
    for (const [dc, dr] of NEIGHBOR_DELTAS[row & 1] ?? []) {
      const nc = col + dc;
      const nr = row + dr;
      if (nc < 0 || nc >= COLS || nr < 0 || nr >= ROWS) continue;
      const next = territoryId(nc, nr);
      if ((dist[next] ?? -1) !== -1) continue;
      dist[next] = (dist[current] ?? 0) + 1;
      queue.push(next);
    }
  }
  return dist;
}

function mix(x: number, y: number, salt: number): number {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + (salt | 0);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
}

function mulberry(state: number): number {
  let a = state | 0;
  a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return (t ^ (t >>> 14)) >>> 0;
}
