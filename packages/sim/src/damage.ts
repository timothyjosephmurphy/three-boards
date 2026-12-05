import { HEIGHT_DEFENCE_PER_TIER, PIECES, type PieceKind } from "@three-boards/content";

/** Ticks to cross from one territory into the next. Uphill adds half the base time per tier. */
export function travelTicks(kind: PieceKind, fromHeight: number, toHeight: number): number {
  const base = PIECES[kind].moveTicks;
  const climb = Math.max(0, toHeight - fromHeight);
  return base + Math.floor((base * climb) / 2);
}

/**
 * Integer damage for one strike.
 * The side that already holds the territory takes less damage on higher ground.
 */
export function strikeDamage(
  attack: number,
  armor: number,
  defenderHeight: number,
  defenderHolds: boolean,
): number {
  if (attack <= 0) return 0;
  const heightMod = defenderHolds ? 100 + HEIGHT_DEFENCE_PER_TIER * defenderHeight : 100;
  const armorMod = 100 + Math.max(0, armor);
  return Math.floor((attack * 10000) / (heightMod * armorMod));
}
