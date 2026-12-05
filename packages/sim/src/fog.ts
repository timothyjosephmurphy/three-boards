import { PIECES, VISION_HEIGHT } from "@three-boards/content";
import type { WorldView } from "./types.js";

/** Territory ids this player can see right now, sorted. */
export function visibleTerritories(world: WorldView, player: number): number[] {
  const seen = new Set<number>();
  const units = world.units.filter((unit) => unit.owner === player).sort((a, b) => a.id - b.id);
  for (const unit of units) {
    const home = world.board.territories[unit.territory];
    if (!home) continue;
    const range = PIECES[unit.kind].vision + (home.height >= VISION_HEIGHT ? 1 : 0);
    const queue: { id: number; dist: number }[] = [{ id: unit.territory, dist: 0 }];
    const visited = new Set<number>([unit.territory]);
    seen.add(unit.territory);
    for (let head = 0; head < queue.length; head++) {
      const item = queue[head];
      if (!item || item.dist >= range) continue;
      const nexts = [...(world.neighbors[item.id] ?? [])].sort((a, b) => a - b);
      for (const next of nexts) {
        if (visited.has(next)) continue;
        visited.add(next);
        seen.add(next);
        queue.push({ id: next, dist: item.dist + 1 });
      }
    }
  }
  return [...seen].sort((a, b) => a - b);
}
