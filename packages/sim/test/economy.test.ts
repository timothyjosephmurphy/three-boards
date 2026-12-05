import { PIECES, holdingStanding } from "@three-boards/content";
import { createMatch } from "../src/index.js";
import { describe, expect, it } from "vitest";

describe("economy", () => {
  it("pays matter from works and standing from holdings on the income beat", () => {
    const match = createMatch({ seed: 1, mapId: "ground", durationTicks: 100 });
    const owned = match.board.territories.filter((territory) => territory.startOwner === 0);
    expect(owned.map((territory) => territory.id).sort((a, b) => a - b)).toEqual([7, 14, 15, 21]);
    const works = owned.filter((territory) => territory.site === "works").length;
    let standing = 0;
    for (const territory of owned) standing += holdingStanding(territory.height, territory.site);
    for (let i = 0; i < 9; i++) match.step();
    expect(match.players[0]!.matter).toBe(6);
    expect(match.players[0]!.standing).toBe(0);
    match.step();
    expect(match.players[0]!.matter).toBe(6 + works);
    expect(match.players[0]!.standing).toBe(standing);
  });

  it("spends matter and fields a levy after the build time", () => {
    const match = createMatch({
      seed: 1,
      mapId: "ground",
      durationTicks: 200,
      startingPieces: [],
    });
    const queued = match.queueCommand({ tick: 0, player: 0, seq: 1, type: "build", piece: "levy" });
    expect(queued.ok).toBe(true);
    match.step();
    expect(match.players[0]!.matter).toBe(6 - PIECES.levy.cost);
    expect(match.units).toHaveLength(0);
    for (let i = 1; i < PIECES.levy.buildTicks; i++) match.step();
    expect(match.units).toHaveLength(1);
    expect(match.units[0]?.kind).toBe("levy");
    expect(match.units[0]?.territory).toBe(match.players[0]!.seat);
    expect(match.units[0]?.owner).toBe(0);
  });

  it("refuses a build the player cannot afford", () => {
    const match = createMatch({
      seed: 1,
      mapId: "ground",
      durationTicks: 20,
      startingPieces: [],
      startingMatter: 1,
    });
    match.queueCommand({ tick: 0, player: 0, seq: 1, type: "build", piece: "levy" });
    match.step();
    expect(match.players[0]!.matter).toBe(1);
    expect(match.units).toHaveLength(0);
  });
});
