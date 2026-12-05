// Original game data. CC BY-SA 4.0. See CONTENT-LICENSE.

export type PieceKind = "levy" | "lancer" | "warden" | "observer";

export type SiteKind = "none" | "seat" | "works" | "archive" | "shrine" | "veil";

export type MapId = "ground" | "seeded";

export interface PieceStats {
  kind: PieceKind;
  /** Matter spent to field the piece. */
  cost: number;
  hp: number;
  /** Damage applied each tick before height and armour. */
  attack: number;
  /** Extra divisor on incoming damage. 0 means no armour. */
  armor: number;
  /** Ticks to cross one edge onto equal or lower ground. */
  moveTicks: number;
  /** Graph distance this piece can see. */
  vision: number;
  /** Ticks from the build order until the piece appears. */
  buildTicks: number;
}

export interface Territory {
  id: number;
  name: string;
  col: number;
  row: number;
  height: 0 | 1 | 2 | 3;
  site: SiteKind;
  /** Player id that begins in possession, or -1. */
  startOwner: number;
  /** Player id whose seat this is, if any. */
  seatOf: number | null;
  neighbors: number[];
  polygon: [number, number][];
}

export interface Board {
  id: MapId;
  /** Seed that shaped heights, sites, or the outline. Ground ignores it. */
  seed: number;
  territories: Territory[];
}
