import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { createMatch, drillCommands, type Command, type MatchConfig } from "../src/index.js";

const fixturePath = fileURLToPath(new URL("./fixtures/ground-replay.json", import.meta.url));

const config: MatchConfig = { seed: 7, mapId: "ground", durationTicks: 400 };

const script: Command[] = [
  { tick: 0, player: 0, seq: 1, type: "move", unitId: 4, dest: 17 },
  { tick: 0, player: 0, seq: 2, type: "move", unitId: 3, dest: 16 },
  { tick: 0, player: 1, seq: 1, type: "move", unitId: 8, dest: 17 },
  { tick: 0, player: 0, seq: 3, type: "build", piece: "levy" },
  { tick: 40, player: 1, seq: 2, type: "build", piece: "observer" },
  { tick: 80, player: 0, seq: 4, type: "move", unitId: 1, dest: 17 },
];

const checkpoints = [0, 1, 30, 50, 100, 200, 400];

function playScript() {
  const match = createMatch(config);
  for (const command of script) match.queueCommand(command);
  const hashes: Record<string, string> = { "0": match.hash() };
  while (match.tick < config.durationTicks) {
    match.step();
    if (checkpoints.includes(match.tick)) hashes[String(match.tick)] = match.hash();
  }
  return { match, hashes };
}

describe("golden replays", () => {
  it("repeats a scripted match byte for byte", () => {
    const first = playScript();
    const second = playScript();
    expect(second.match.canonical()).toBe(first.match.canonical());
    expect(second.hashes).toEqual(first.hashes);
    const body = {
      config,
      script,
      hashes: first.hashes,
      finalTick: first.match.tick,
      winner: first.match.winner,
      standing: first.match.players.map((player) => player.standing),
    };
    if (process.env.UPDATE_GOLDEN === "1") {
      writeFileSync(fixturePath, `${JSON.stringify(body, null, 2)}\n`);
    }
    const saved = JSON.parse(readFileSync(fixturePath, "utf8")) as typeof body;
    expect(first.hashes).toEqual(saved.hashes);
    expect(first.match.winner).toBe(saved.winner);
    expect(first.match.players.map((player) => player.standing)).toEqual(saved.standing);
  });

  it("applies same-tick orders independently of insertion order", () => {
    const left = createMatch({ seed: 1, mapId: "ground", durationTicks: 20 });
    const right = createMatch({ seed: 1, mapId: "ground", durationTicks: 20 });
    const move: Command = { tick: 0, player: 0, seq: 1, type: "move", unitId: 4, dest: 17 };
    const build: Command = { tick: 0, player: 0, seq: 2, type: "build", piece: "levy" };
    left.queueCommand(move);
    left.queueCommand(build);
    right.queueCommand(build);
    right.queueCommand(move);
    left.step();
    right.step();
    expect(left.hash()).toBe(right.hash());
  });

  it("plays the same rival twice from one seed", () => {
    const run = () => {
      const match = createMatch({ seed: 4, mapId: "ground", durationTicks: 250 });
      while (!match.over && match.tick < 250) {
        for (const player of [1]) {
          for (const command of drillCommands(match.neighbors, match.view(player))) {
            match.queueCommand(command);
          }
        }
        match.step();
      }
      return match.hash();
    };
    expect(run()).toBe(run());
  });
});
