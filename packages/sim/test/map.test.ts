import { createBoard } from "@three-boards/content";
import { describe, expect, it } from "vitest";

describe("board graph", () => {
  const ground = createBoard("ground", 1);

  it("has one connected mosaic with a seat for each player", () => {
    expect(ground.territories).toHaveLength(35);
    const seen = new Set<number>([0]);
    const queue = [0];
    const neighbors = ground.territories.map((territory) => territory.neighbors);
    for (let head = 0; head < queue.length; head++) {
      const current = queue[head] ?? 0;
      for (const next of neighbors[current] ?? []) {
        if (seen.has(next)) continue;
        seen.add(next);
        queue.push(next);
      }
    }
    expect(seen.size).toBe(35);
    expect(ground.territories.filter((territory) => territory.seatOf === 0)).toHaveLength(1);
    expect(ground.territories.filter((territory) => territory.seatOf === 1)).toHaveLength(1);
    expect(ground.territories[10]?.height).toBe(3);
    expect(ground.territories[14]?.height).toBe(0);
    expect(ground.territories[16]?.height).toBe(2);
    expect(ground.territories[14]?.site).toBe("seat");
    expect(ground.territories[15]?.site).toBe("works");
  });

  it("keeps neighbor links symmetric and shares corners", () => {
    for (const territory of ground.territories) {
      for (const neighborId of territory.neighbors) {
        const neighbor = ground.territories[neighborId];
        expect(neighbor?.neighbors).toContain(territory.id);
        const mine = new Set(territory.polygon.map(([x, y]) => `${x}:${y}`));
        const shared = (neighbor?.polygon ?? []).filter(([x, y]) => mine.has(`${x}:${y}`));
        expect(shared.length).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it("ignores the seed on the fixed board and uses it on a seeded board", () => {
    const other = createBoard("ground", 99);
    expect(other.territories.map((territory) => territory.height)).toEqual(
      ground.territories.map((territory) => territory.height),
    );
    const seededA = createBoard("seeded", 11);
    const seededB = createBoard("seeded", 11);
    const seededC = createBoard("seeded", 12);
    expect(seededA.territories.map((territory) => territory.polygon)).toEqual(
      seededB.territories.map((territory) => territory.polygon),
    );
    expect(seededA.territories[14]?.height).toBe(0);
    expect(seededA.territories[20]?.height).toBe(0);
    expect(seededA.territories[14]?.seatOf).toBe(0);
    const same = seededA.territories.every(
      (territory, index) => territory.height === seededC.territories[index]?.height,
    );
    expect(same).toBe(false);
  });
});
