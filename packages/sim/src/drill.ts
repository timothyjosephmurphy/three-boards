import { PIECES, UNIT_CAP, type PieceKind } from "@three-boards/content";
import type { Command, PlayerView } from "./types.js";

/**
 * Placeholder rival for the local skirmish.
 * It sees only the player view: current sight, plus what it remembers.
 * Personas with a style of play come later.
 */
export function drillCommands(
  neighbors: readonly (readonly number[])[],
  view: PlayerView,
): Command[] {
  if (view.over || view.eliminated) return [];
  const commands: Command[] = [];
  let seq = 1;
  const piece = chooseBuild(view);
  if (piece) {
    commands.push({ tick: view.tick, player: view.you, seq: seq++, type: "build", piece });
  }
  const idle = view.yourUnits.filter(
    (unit) => !unit.routed && unit.path.length === 0 && unit.edgeTicks === 0,
  );
  const targets = targetSet(view);
  for (const unit of idle) {
    const dest = nearest(neighbors, unit.territory, targets);
    if (dest === null || dest === unit.territory) continue;
    commands.push({
      tick: view.tick,
      player: view.you,
      seq: seq++,
      type: "move",
      unitId: unit.id,
      dest,
    });
  }
  return commands;
}

function chooseBuild(view: PlayerView): PieceKind | null {
  if (view.build) return null;
  if (view.yourUnits.length >= Math.min(UNIT_CAP, 8)) return null;
  const counts: Record<PieceKind, number> = { levy: 0, lancer: 0, warden: 0, observer: 0 };
  for (const unit of view.yourUnits) counts[unit.kind] += 1;
  const order: PieceKind[] = [];
  if (counts.observer < 1) order.push("observer");
  if (counts.warden < 1) order.push("warden");
  if (counts.lancer < 2) order.push("lancer");
  order.push("levy");
  for (const kind of order) {
    if (view.matter >= PIECES[kind].cost) return kind;
  }
  return null;
}

function targetSet(view: PlayerView): Set<number> {
  const enemies = view.territories.filter(
    (territory) =>
      territory.status === "visible" && territory.units.some((unit) => unit.owner !== view.you),
  );
  if (enemies.length > 0) return new Set(enemies.map((territory) => territory.id));

  const prizes = view.territories.filter((territory) => {
    if (
      territory.status === "unknown" ||
      territory.owner === null ||
      territory.owner === view.you
    ) {
      return false;
    }
    return (
      territory.owner !== -1 ||
      territory.site === "works" ||
      territory.site === "shrine" ||
      territory.site === "archive" ||
      territory.site === "seat"
    );
  });
  if (prizes.length > 0) return new Set(prizes.map((territory) => territory.id));

  const unknown = view.territories.filter((territory) => territory.status === "unknown");
  if (unknown.length > 0) return new Set(unknown.map((territory) => territory.id));

  const staleForeign = view.territories.filter(
    (territory) => territory.status === "stale" && territory.owner !== view.you,
  );
  return new Set(staleForeign.map((territory) => territory.id));
}

function nearest(
  neighbors: readonly (readonly number[])[],
  from: number,
  candidates: Set<number>,
): number | null {
  if (candidates.size === 0) return null;
  if (candidates.has(from)) return from;
  const seen = new Set<number>([from]);
  let frontier = [from];
  while (frontier.length > 0) {
    const next: number[] = [];
    for (const id of frontier) {
      for (const neighbor of [...(neighbors[id] ?? [])].sort((a, b) => a - b)) {
        if (seen.has(neighbor)) continue;
        seen.add(neighbor);
        next.push(neighbor);
      }
    }
    next.sort((a, b) => a - b);
    const hit = next.find((id) => candidates.has(id));
    if (hit !== undefined) return hit;
    frontier = next;
  }
  return null;
}
