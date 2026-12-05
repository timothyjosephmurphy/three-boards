import { PIECES } from "@three-boards/content";
import { createMatch, strikeDamage } from "../src/index.js";
import { describe, expect, it } from "vitest";

describe("combat", () => {
  it("keeps damage on integers", () => {
    expect(strikeDamage(8, 0, 0, false)).toBe(8);
    expect(strikeDamage(8, 0, 3, true)).toBe(5);
    expect(strikeDamage(8, 80, 0, false)).toBe(4);
    expect(strikeDamage(0, 0, 0, false)).toBe(0);
  });

  it("trades blows with no randomness and no friendly fire", () => {
    const match = createMatch({ seed: 3, mapId: "ground", durationTicks: 30, startingPieces: [] });
    const a = match.spawnUnit(0, "levy", 17);
    const b = match.spawnUnit(1, "levy", 17);
    const friend = match.spawnUnit(0, "levy", 17);
    const before = friend.hp;
    const blow = strikeDamage(PIECES.levy.attack, 0, match.board.territories[17]!.height, false);
    match.step();
    // Both of your levies strike the rival's only piece. The rival strikes the lowest id.
    expect(a.hp).toBe(PIECES.levy.hp - blow);
    expect(b.hp).toBe(PIECES.levy.hp - blow * 2);
    expect(friend.hp).toBe(before);
  });

  it("gives the holder of higher ground less damage", () => {
    const match = createMatch({ seed: 3, mapId: "ground", durationTicks: 30, startingPieces: [] });
    match.owners[10] = 0;
    const holder = match.spawnUnit(0, "levy", 10);
    const raider = match.spawnUnit(1, "levy", 10);
    const height = match.board.territories[10]!.height;
    expect(height).toBe(3);
    match.step();
    expect(holder.hp).toBe(PIECES.levy.hp - strikeDamage(PIECES.levy.attack, 0, height, true));
    expect(raider.hp).toBe(PIECES.levy.hp - strikeDamage(PIECES.levy.attack, 0, height, false));
    expect(holder.hp).toBeGreaterThan(raider.hp);
  });

  it("routs a piece below a quarter of its strength", () => {
    const match = createMatch({ seed: 3, mapId: "ground", durationTicks: 30, startingPieces: [] });
    const broken = match.spawnUnit(0, "levy", 17, 50);
    match.step();
    expect(broken.routed).toBe(true);
    expect(broken.path[broken.path.length - 1]).toBe(match.players[0]!.seat);
  });

  it("ends the match when a seat is taken", () => {
    const match = createMatch({ seed: 3, mapId: "ground", durationTicks: 50, startingPieces: [] });
    const seat = match.players[0]!.seat;
    match.spawnUnit(1, "warden", seat);
    match.step();
    expect(match.players[0]!.eliminated).toBe(true);
    expect(match.over).toBe(true);
    expect(match.winner).toBe(1);
    expect(match.endReason).toBe("seat");
    expect(match.units.every((unit) => unit.owner !== 0)).toBe(true);
  });
});
