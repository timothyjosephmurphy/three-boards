/** Shortest path as the list of territories to enter. Empty if already there, null if unreachable. */
export function shortestPath(
  neighbors: readonly (readonly number[])[],
  from: number,
  to: number,
): number[] | null {
  if (from === to) return [];
  const prev = new Map<number, number>();
  prev.set(from, -1);
  const queue = [from];
  for (let head = 0; head < queue.length; head++) {
    const current = queue[head] ?? 0;
    const nexts = [...(neighbors[current] ?? [])].sort((a, b) => a - b);
    for (const next of nexts) {
      if (prev.has(next)) continue;
      prev.set(next, current);
      if (next === to) {
        const path: number[] = [];
        let cursor = to;
        while (cursor !== from) {
          path.push(cursor);
          const parent = prev.get(cursor);
          if (parent === undefined || parent < 0) break;
          cursor = parent;
        }
        path.reverse();
        return path;
      }
      queue.push(next);
    }
  }
  return null;
}
