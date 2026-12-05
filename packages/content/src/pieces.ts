// Original game data. CC BY-SA 4.0. See CONTENT-LICENSE.

import type { PieceKind, PieceStats } from "./types.js";

export const PIECES: Record<PieceKind, PieceStats> = {
  levy: {
    kind: "levy",
    cost: 2,
    hp: 400,
    attack: 8,
    armor: 0,
    moveTicks: 30,
    vision: 2,
    buildTicks: 50,
  },
  lancer: {
    kind: "lancer",
    cost: 4,
    hp: 280,
    attack: 14,
    armor: 0,
    moveTicks: 18,
    vision: 2,
    buildTicks: 70,
  },
  warden: {
    kind: "warden",
    cost: 5,
    hp: 900,
    attack: 7,
    armor: 80,
    moveTicks: 44,
    vision: 1,
    buildTicks: 90,
  },
  observer: {
    kind: "observer",
    cost: 3,
    hp: 200,
    attack: 4,
    armor: 0,
    moveTicks: 22,
    vision: 4,
    buildTicks: 55,
  },
};

export const PIECE_KINDS: readonly PieceKind[] = ["levy", "lancer", "warden", "observer"];

export function isPieceKind(value: string): value is PieceKind {
  return PIECE_KINDS.includes(value as PieceKind);
}
