import { createMatch } from "../src/index.js";
import { describe, expect, it } from "vitest";

describe("fog", () => {
  it("hides the far seat until a piece marches into sight", () => {
    const match = createMatch({ seed: 2, mapId: "ground", durationTicks: 2000 });
    const opening = match.view(0);
    const far = opening.territories.find((territory) => territory.id === match.players[1]!.seat);
    expect(far?.status).toBe("unknown");
    expect(far?.units).toEqual([]);
    const seenEnemy = opening.territories.some((territory) =>
      territory.units.some((unit) => unit.owner === 1),
    );
    expect(seenEnemy).toBe(false);
    const own = opening.territories.find((territory) => territory.id === match.players[0]!.seat);
    expect(own?.status).toBe("visible");
    expect(own?.units.length).toBeGreaterThan(0);

    const observer = match.units.find((unit) => unit.owner === 0 && unit.kind === "observer");
    expect(observer).toBeTruthy();
    match.queueCommand({
      tick: 0,
      player: 0,
      seq: 1,
      type: "move",
      unitId: observer!.id,
      dest: match.players[1]!.seat,
    });
    let saw = false;
    for (let i = 0; i < 800 && !saw; i++) {
      match.step();
      saw = match
        .view(0)
        .territories.some((territory) => territory.units.some((unit) => unit.owner === 1));
    }
    expect(saw).toBe(true);
    const remembered = match
      .view(0)
      .territories.filter((territory) => territory.status !== "unknown");
    expect(remembered.length).toBeGreaterThan(4);
  });
});
