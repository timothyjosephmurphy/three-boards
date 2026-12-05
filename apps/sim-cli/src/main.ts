import { createMatch, drillCommands } from "@three-boards/sim";

const ticks = Number(process.argv[2] ?? 300);
const match = createMatch({ seed: 4, mapId: "ground", durationTicks: ticks });
while (!match.over && match.tick < ticks) {
  for (const player of [0, 1]) {
    for (const command of drillCommands(match.neighbors, match.view(player))) {
      match.queueCommand(command);
    }
  }
  match.step();
}

console.log(
  JSON.stringify({
    tick: match.tick,
    hash: match.hash(),
    winner: match.winner,
    end: match.endReason,
    standing: match.players.map((player) => player.standing),
    units: match.units.length,
  }),
);
