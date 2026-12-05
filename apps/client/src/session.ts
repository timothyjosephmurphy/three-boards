import { TICK_MS, type MapId, type PieceKind } from "@three-boards/content";
import { createMatch, drillCommands, type PlayerView } from "@three-boards/sim";
import { mountBoard } from "./board.js";

export interface HudState {
  view: PlayerView;
  paused: boolean;
  speed: number;
  selected: number[];
  note: string;
}

export interface Skirmish {
  destroy(): void;
  togglePause(): void;
  setSpeed(speed: number): void;
  build(piece: PieceKind): void;
  hold(): void;
  sendHome(): void;
  clear(): void;
}

export async function startSkirmish(options: {
  mapId: MapId;
  seed: number;
  durationTicks: number;
  host: HTMLElement;
  onFrame: (state: HudState) => void;
}): Promise<Skirmish> {
  const match = createMatch({
    seed: options.seed,
    mapId: options.mapId,
    durationTicks: options.durationTicks,
  });
  const board = await mountBoard(options.host, match.board);
  const selected = new Set<number>();
  let paused = false;
  let speed = 1;
  let acc = 0;
  let seq = 1;
  let stopped = false;
  let last = performance.now();
  let note = "";
  let noteUntil = -1;

  const publish = () => {
    for (const id of [...selected]) {
      if (!match.units.some((unit) => unit.id === id && unit.owner === 0 && !unit.routed)) {
        selected.delete(id);
      }
    }
    if (match.tick > noteUntil) note = "";
    board.draw(match.view(0), selected);
    options.onFrame({
      view: match.view(0),
      paused,
      speed,
      selected: [...selected],
      note,
    });
  };

  board.onPick = (territoryId, button) => {
    if (match.over) return;
    const yours = match.units.filter(
      (unit) => unit.owner === 0 && unit.territory === territoryId && !unit.routed,
    );
    if (button === 2) {
      const tick = match.tick;
      for (const id of selected) {
        const unit = match.units.find(
          (entry) => entry.id === id && entry.owner === 0 && !entry.routed,
        );
        if (!unit) continue;
        if (unit.territory === territoryId) {
          match.queueCommand({ tick, player: 0, seq: seq++, type: "hold", unitId: id });
          note = "Holding";
        } else {
          match.queueCommand({
            tick,
            player: 0,
            seq: seq++,
            type: "move",
            unitId: id,
            dest: territoryId,
          });
          note = "Marching";
        }
        noteUntil = tick;
      }
      publish();
      return;
    }
    selected.clear();
    for (const unit of yours) selected.add(unit.id);
    publish();
  };

  const frame = (now: number) => {
    if (stopped) return;
    const delta = Math.min(80, now - last);
    last = now;
    if (!paused && !match.over) {
      acc += delta * speed;
      let steps = 0;
      while (acc >= TICK_MS && steps < 8 && !match.over) {
        acc -= TICK_MS;
        steps += 1;
        for (const command of drillCommands(match.neighbors, match.view(1))) {
          match.queueCommand(command);
        }
        match.step();
      }
    }
    publish();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);

  const queueBuild = (piece: PieceKind) => {
    if (match.over || match.players[0]?.eliminated) return;
    const result = match.queueCommand({
      tick: match.tick,
      player: 0,
      seq: seq++,
      type: "build",
      piece,
    });
    note = result.ok ? `${piece} ordered` : (result.reason ?? "Could not field that");
    noteUntil = match.tick;
    publish();
  };

  const onKey = (event: KeyboardEvent) => {
    if (stopped) return;
    const target = event.target;
    if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) return;
    if (event.key === " ") {
      event.preventDefault();
      paused = !paused;
      publish();
    } else if (event.key === "Escape") {
      selected.clear();
      publish();
    } else if (event.key === "1") queueBuild("levy");
    else if (event.key === "2") queueBuild("lancer");
    else if (event.key === "3") queueBuild("warden");
    else if (event.key === "4") queueBuild("observer");
  };
  const api: Skirmish = {
    destroy() {
      stopped = true;
      window.removeEventListener("keydown", onKey);
      board.destroy();
    },
    togglePause() {
      paused = !paused;
      publish();
    },
    setSpeed(next) {
      speed = next;
      publish();
    },
    build(piece) {
      queueBuild(piece);
    },
    hold() {
      const tick = match.tick;
      for (const id of selected) {
        match.queueCommand({ tick, player: 0, seq: seq++, type: "hold", unitId: id });
      }
      publish();
    },
    sendHome() {
      const seat = match.players[0]?.seat;
      if (seat === undefined) return;
      const tick = match.tick;
      for (const id of selected) {
        match.queueCommand({ tick, player: 0, seq: seq++, type: "move", unitId: id, dest: seat });
      }
      publish();
    },
    clear() {
      selected.clear();
      publish();
    },
  };
  window.addEventListener("keydown", onKey);
  return api;
}
