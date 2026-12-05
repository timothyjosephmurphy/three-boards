import { createMatch } from "../src/index.js";
import { travelTicks } from "../src/damage.js";
import { describe, expect, it } from "vitest";

describe("movement", () => {
  it("crosses one edge in the exact travel time, slower uphill", () => {
    const match = createMatch({ seed: 1, mapId: "ground", durationTicks: 500, startingPieces: [] });
    const levy = match.spawnUnit(0, "levy", 14);
    const from = match.board.territories[14]?.height ?? 0;
    const to = match.board.territories[15]?.height ?? 0;
    const ticks = travelTicks("levy", from, to);
    expect(to).toBeGreaterThan(from);
    expect(ticks).toBeGreaterThan(travelTicks("levy", to, from));
    expect(
      match.queueCommand({ tick: 0, player: 0, seq: 1, type: "move", unitId: levy.id, dest: 15 })
        .ok,
    ).toBe(true);
    for (let i = 0; i < ticks - 1; i++) match.step();
    expect(levy.territory).toBe(14);
    match.step();
    expect(levy.territory).toBe(15);
    expect(levy.path).toEqual([]);
  });

  it("hold cancels a march", () => {
    const match = createMatch({ seed: 1, mapId: "ground", durationTicks: 100, startingPieces: [] });
    const levy = match.spawnUnit(0, "levy", 14);
    match.queueCommand({ tick: 0, player: 0, seq: 1, type: "move", unitId: levy.id, dest: 17 });
    match.step();
    expect(levy.path.length).toBeGreaterThan(0);
    match.queueCommand({ tick: match.tick, player: 0, seq: 2, type: "hold", unitId: levy.id });
    match.step();
    expect(levy.path).toEqual([]);
    const at = levy.territory;
    match.step();
    expect(levy.territory).toBe(at);
  });

  it("rejects orders for a piece you do not have", () => {
    const match = createMatch({ seed: 1, mapId: "ground", durationTicks: 20, startingPieces: [] });
    const result = match.queueCommand({
      tick: 0,
      player: 0,
      seq: 1,
      type: "move",
      unitId: 99,
      dest: 15,
    });
    expect(result.ok).toBe(false);
  });
});
