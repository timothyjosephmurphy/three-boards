import type { Board, MapId, PieceKind, SiteKind } from "@three-boards/content";

export interface MatchConfig {
  seed: number;
  mapId: MapId;
  durationTicks: number;
  startingMatter?: number;
  startingPieces?: readonly PieceKind[];
}

export type Command =
  | {
      tick: number;
      player: number;
      seq: number;
      type: "move";
      unitId: number;
      dest: number;
    }
  | {
      tick: number;
      player: number;
      seq: number;
      type: "hold";
      unitId: number;
      dest?: undefined;
      piece?: undefined;
    }
  | {
      tick: number;
      player: number;
      seq: number;
      type: "build";
      piece: PieceKind;
      unitId?: undefined;
      dest?: undefined;
    };

export type EndReason = "none" | "seat" | "time";

export interface PlayerState {
  id: number;
  matter: number;
  standing: number;
  eliminated: boolean;
  seat: number;
  build: { piece: PieceKind; remaining: number } | null;
}

export interface UnitState {
  id: number;
  owner: number;
  kind: PieceKind;
  hp: number;
  maxHp: number;
  territory: number;
  routed: boolean;
  path: number[];
  progress: number;
  edgeTicks: number;
}

export interface MemoryCell {
  owner: number;
  presence: number;
  tick: number;
}

export interface UnitView {
  id: number;
  owner: number;
  kind: PieceKind;
  hp: number;
  maxHp: number;
  territory: number;
  routed: boolean;
  /** Empty for pieces that are not yours. Orders stay hidden. */
  path: number[];
  progress: number;
  edgeTicks: number;
}

export interface TerritoryView {
  id: number;
  status: "unknown" | "stale" | "visible";
  name: string | null;
  height: 0 | 1 | 2 | 3 | null;
  site: SiteKind | null;
  /** -1 is a known neutral holding. Null means not yet seen. */
  owner: number | null;
  units: UnitView[];
  presence: number | null;
  seenTick: number | null;
}

export interface PlayerView {
  tick: number;
  you: number;
  matter: number;
  standing: number;
  eliminated: boolean;
  over: boolean;
  winner: number | null;
  endReason: EndReason;
  durationTicks: number;
  build: { piece: PieceKind; remaining: number; total: number } | null;
  standings: { id: number; standing: number; eliminated: boolean }[];
  territories: TerritoryView[];
  yourUnits: UnitView[];
}

export interface QueueResult {
  ok: boolean;
  reason?: string;
}

/** Fields the view and the rival read. The view never receives hidden orders. */
export interface WorldView {
  tick: number;
  over: boolean;
  winner: number | null;
  endReason: EndReason;
  durationTicks: number;
  board: Board;
  owners: readonly number[];
  units: readonly UnitState[];
  players: readonly PlayerState[];
  memory: readonly ReadonlyMap<number, MemoryCell>[];
  neighbors: readonly (readonly number[])[];
}
