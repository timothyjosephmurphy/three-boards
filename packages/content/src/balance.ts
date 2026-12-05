// Original game data. CC BY-SA 4.0. See CONTENT-LICENSE.

import type { PieceKind } from "./types.js";

/** Simulation steps per second. */
export const TICK_HZ = 10;

export const TICK_MS = 100;

/** Matter granted by each owned Works, once per income period. */
export const WORKS_INCOME = 1;

/** Ticks between Matter income and Standing awards. */
export const INCOME_PERIOD = 10;

export const STARTING_MATTER = 6;

export const STARTING_PIECES: readonly PieceKind[] = ["levy", "levy", "observer", "lancer"];

/** Standing added when a fleeing piece is taken. */
export const CAPTURE_STANDING = 2;

/** A side may have at most this many pieces on the board. */
export const UNIT_CAP = 12;

/** Percent added to the damage divisor for each terrace the defender holds. */
export const HEIGHT_DEFENCE_PER_TIER = 15;

/** Default single-board skirmish length: 3 minutes. */
export const SKIRMISH_TICKS = TICK_HZ * 180;

export const SHORT_SKIRMISH_TICKS = TICK_HZ * 45;

/** Owning a territory of this height or more adds one to vision range. */
export const VISION_HEIGHT = 2;

export const PLAYER_COUNT = 2;

/**
 * Standing gained each income period for a held territory:
 * 1 + height, plus a site bonus.
 */
export function holdingStanding(height: number, site: string): number {
  let gain = 1 + height;
  if (site === "works") gain += 2;
  if (site === "shrine") gain += 3;
  if (site === "archive") gain += 1;
  if (site === "seat") gain += 1;
  return gain;
}
