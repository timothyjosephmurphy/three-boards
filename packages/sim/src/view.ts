import { PIECES } from "@three-boards/content";
import { visibleTerritories } from "./fog.js";
import type { PlayerView, TerritoryView, UnitState, UnitView, WorldView } from "./types.js";

export function buildView(world: WorldView, player: number): PlayerView {
  const you = world.players[player];
  if (!you) throw new Error(`Unknown player ${player}`);
  const visible = new Set(visibleTerritories(world, player));
  const memory = world.memory[player];
  const territories: TerritoryView[] = world.board.territories.map((territory) => {
    const isVisible = visible.has(territory.id);
    const remembered = memory?.get(territory.id);
    const status = isVisible ? "visible" : remembered ? "stale" : "unknown";
    const known = status !== "unknown";
    return {
      id: territory.id,
      status,
      name: known ? territory.name : null,
      height: known ? territory.height : null,
      site: known ? territory.site : null,
      owner: known
        ? remembered && !isVisible
          ? remembered.owner
          : (world.owners[territory.id] ?? -1)
        : null,
      units: isVisible ? unitsAt(world, territory.id, player) : [],
      presence: isVisible
        ? world.units.filter((unit) => unit.territory === territory.id).length
        : (remembered?.presence ?? null),
      seenTick: remembered?.tick ?? (isVisible ? world.tick : null),
    };
  });
  return {
    tick: world.tick,
    you: player,
    matter: you.matter,
    standing: you.standing,
    eliminated: you.eliminated,
    over: world.over,
    winner: world.winner,
    endReason: world.endReason,
    durationTicks: world.durationTicks,
    build: you.build
      ? {
          piece: you.build.piece,
          remaining: you.build.remaining,
          total: PIECES[you.build.piece].buildTicks,
        }
      : null,
    standings: world.players.map((entry) => ({
      id: entry.id,
      standing: entry.standing,
      eliminated: entry.eliminated,
    })),
    territories,
    yourUnits: world.units
      .filter((unit) => unit.owner === player)
      .sort((a, b) => a.id - b.id)
      .map((unit) => toView(unit, true)),
  };
}

function unitsAt(world: WorldView, territory: number, viewer: number): UnitView[] {
  return world.units
    .filter((unit) => unit.territory === territory)
    .sort((a, b) => a.id - b.id)
    .map((unit) => toView(unit, unit.owner === viewer));
}

function toView(unit: UnitState, revealOrders: boolean): UnitView {
  return {
    id: unit.id,
    owner: unit.owner,
    kind: unit.kind,
    hp: unit.hp,
    maxHp: unit.maxHp,
    territory: unit.territory,
    routed: unit.routed,
    path: revealOrders ? [...unit.path] : [],
    progress: revealOrders ? unit.progress : 0,
    edgeTicks: revealOrders ? unit.edgeTicks : 0,
  };
}
