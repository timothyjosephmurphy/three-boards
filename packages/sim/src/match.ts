import {
  CAPTURE_STANDING,
  INCOME_PERIOD,
  PIECES,
  PLAYER_COUNT,
  STARTING_MATTER,
  STARTING_PIECES,
  UNIT_CAP,
  WORKS_INCOME,
  createBoard,
  holdingStanding,
  isPieceKind,
  type PieceKind,
} from "@three-boards/content";
import { strikeDamage, travelTicks } from "./damage.js";
import { fnv1a } from "./hash.js";
import { visibleTerritories } from "./fog.js";
import { shortestPath } from "./path.js";
import type {
  Command,
  EndReason,
  MatchConfig,
  MemoryCell,
  PlayerState,
  QueueResult,
  UnitState,
  WorldView,
} from "./types.js";
import { buildView } from "./view.js";
import type { PlayerView } from "./types.js";

export class Match implements WorldView {
  readonly config: Required<MatchConfig>;
  readonly board: WorldView["board"];
  readonly neighbors: number[][];
  readonly owners: number[];
  readonly players: PlayerState[];
  units: UnitState[];
  tick = 0;
  over = false;
  winner: number | null = null;
  endReason: EndReason = "none";
  readonly memory: Map<number, MemoryCell>[];
  readonly durationTicks: number;
  private nextUnitId = 1;
  private orders: Command[] = [];

  constructor(config: MatchConfig) {
    this.config = {
      seed: config.seed >>> 0,
      mapId: config.mapId,
      durationTicks: config.durationTicks,
      startingMatter: config.startingMatter ?? STARTING_MATTER,
      startingPieces: config.startingPieces ?? [...STARTING_PIECES],
    };
    this.durationTicks = this.config.durationTicks;
    this.board = createBoard(this.config.mapId, this.config.seed);
    this.neighbors = this.board.territories.map((territory) => territory.neighbors);
    this.owners = this.board.territories.map((territory) => territory.startOwner);
    this.players = [];
    for (let id = 0; id < PLAYER_COUNT; id++) {
      const seat = this.board.territories.find((territory) => territory.seatOf === id);
      if (!seat) throw new Error(`Missing seat for player ${id}`);
      this.players.push({
        id,
        matter: this.config.startingMatter,
        standing: 0,
        eliminated: false,
        seat: seat.id,
        build: null,
      });
    }
    this.units = [];
    this.memory = [new Map(), new Map()];
    for (const player of this.players) {
      for (const kind of this.config.startingPieces) {
        this.spawnUnit(player.id, kind, player.seat);
      }
    }
    this.remember();
  }

  spawnUnit(owner: number, kind: PieceKind, territory: number, hp?: number): UnitState {
    const stats = PIECES[kind];
    const unit: UnitState = {
      id: this.nextUnitId++,
      owner,
      kind,
      hp: hp ?? stats.hp,
      maxHp: stats.hp,
      territory,
      routed: false,
      path: [],
      progress: 0,
      edgeTicks: 0,
    };
    this.units.push(unit);
    return unit;
  }

  queueCommand(command: Command): QueueResult {
    if (this.over) return { ok: false, reason: "The match is over." };
    if (!Number.isInteger(command.tick) || command.tick < this.tick) {
      return { ok: false, reason: "That order is late." };
    }
    const player = this.players[command.player];
    if (!player) return { ok: false, reason: "Unknown player." };
    if (player.eliminated) return { ok: false, reason: "That player is out." };
    if (command.type === "build") {
      if (!isPieceKind(command.piece)) return { ok: false, reason: "Unknown piece." };
    } else {
      const unit = this.units.find((entry) => entry.id === command.unitId);
      if (!unit || unit.owner !== player.id)
        return { ok: false, reason: "That piece is not yours." };
      if (
        command.type === "move" &&
        (command.dest < 0 || command.dest >= this.board.territories.length)
      ) {
        return { ok: false, reason: "Unknown territory." };
      }
    }
    this.orders.push(command);
    return { ok: true };
  }

  step(): void {
    if (this.over) return;
    const due = this.orders
      .filter((command) => command.tick === this.tick)
      .sort((a, b) => a.player - b.player || a.seq - b.seq || a.type.localeCompare(b.type));
    this.orders = this.orders.filter((command) => command.tick !== this.tick);
    for (const command of due) this.apply(command);
    this.moveUnits();
    this.resolveCombat();
    this.advanceBuilds();
    this.updateOwners();
    if (this.tick % INCOME_PERIOD === INCOME_PERIOD - 1) this.payIncome();
    this.eliminateLosers();
    this.recoverRouted();
    this.tick += 1;
    this.remember();
    if (!this.over && this.tick >= this.durationTicks) {
      this.over = true;
      this.endReason = "time";
      this.winner = this.winnerByStanding();
    }
  }

  view(player: number): PlayerView {
    return buildView(this, player);
  }

  canonical(): string {
    const lines: string[] = [];
    lines.push(`map:${this.board.id}`);
    lines.push(`seed:${this.config.seed}`);
    lines.push(`tick:${this.tick}`);
    lines.push(`over:${this.over ? 1 : 0}`);
    lines.push(`winner:${this.winner === null ? "-" : this.winner}`);
    lines.push(`end:${this.endReason}`);
    for (const player of this.players) {
      const build = player.build ? `${player.build.piece}:${player.build.remaining}` : "-";
      lines.push(
        `P${player.id} matter:${player.matter} standing:${player.standing} out:${player.eliminated ? 1 : 0} build:${build}`,
      );
    }
    for (const territory of this.board.territories) {
      lines.push(`T${territory.id} owner:${this.owners[territory.id] ?? -1}`);
    }
    for (const unit of [...this.units].sort((a, b) => a.id - b.id)) {
      lines.push(
        `U${unit.id} ${unit.owner} ${unit.kind} hp:${unit.hp} at:${unit.territory} rout:${unit.routed ? 1 : 0} path:${unit.path.join(".")} prog:${unit.progress}/${unit.edgeTicks}`,
      );
    }
    for (const player of this.players) {
      lines.push(`V${player.id}:${visibleTerritories(this, player.id).join(".")}`);
      const cells = [...(this.memory[player.id]?.entries() ?? [])].sort((a, b) => a[0] - b[0]);
      lines.push(
        `M${player.id}:${cells
          .map(([id, cell]) => `${id}@${cell.owner},${cell.presence},${cell.tick}`)
          .join(";")}`,
      );
    }
    const pending = [...this.orders].sort(
      (a, b) => a.tick - b.tick || a.player - b.player || a.seq - b.seq,
    );
    for (const command of pending) {
      const unitId = "unitId" in command ? command.unitId : "-";
      const dest = "dest" in command ? command.dest : "-";
      const piece = "piece" in command ? command.piece : "-";
      lines.push(
        `C${command.tick}:${command.player}:${command.seq}:${command.type}:${unitId}:${dest}:${piece}`,
      );
    }
    return lines.join("\n");
  }

  hash(): string {
    return fnv1a(this.canonical());
  }

  private apply(command: Command): void {
    const player = this.players[command.player];
    if (!player || player.eliminated) return;
    if (command.type === "build") {
      this.tryBuild(player, command.piece);
      return;
    }
    const unit = this.units.find((entry) => entry.id === command.unitId);
    if (!unit || unit.owner !== player.id || unit.routed) return;
    if (command.type === "hold") {
      unit.path = [];
      unit.progress = 0;
      unit.edgeTicks = 0;
      return;
    }
    const path = shortestPath(this.neighbors, unit.territory, command.dest);
    if (!path) return;
    unit.path = path;
    unit.progress = 0;
    const next = path[0];
    unit.edgeTicks = next === undefined ? 0 : this.edgeCost(unit, unit.territory, next);
  }

  private tryBuild(player: PlayerState, piece: PieceKind): void {
    const stats = PIECES[piece];
    if (player.build) return;
    if (player.matter < stats.cost) return;
    if (this.countUnits(player.id) >= UNIT_CAP) return;
    if ((this.owners[player.seat] ?? -1) !== player.id) return;
    player.matter -= stats.cost;
    player.build = { piece, remaining: stats.buildTicks };
  }

  private moveUnits(): void {
    const arrived: number[] = [];
    for (const unit of [...this.units].sort((a, b) => a.id - b.id)) {
      const nextId = unit.path[0];
      if (nextId === undefined) continue;
      unit.progress += 1;
      if (unit.progress < unit.edgeTicks) continue;
      unit.path.shift();
      unit.territory = nextId;
      unit.progress = 0;
      const further = unit.path[0];
      unit.edgeTicks = further === undefined ? 0 : this.edgeCost(unit, nextId, further);
      if (unit.routed) arrived.push(unit.id);
    }
    for (const id of arrived) {
      const unit = this.units.find((entry) => entry.id === id);
      if (!unit || !unit.routed || !this.aloneAmongEnemies(unit)) continue;
      this.capture(unit);
    }
  }

  private aloneAmongEnemies(unit: UnitState): boolean {
    const sharing = this.units.filter((entry) => entry.territory === unit.territory);
    const friends = sharing.some((entry) => entry.owner === unit.owner && entry.id !== unit.id);
    const enemies = sharing.some((entry) => entry.owner !== unit.owner);
    return enemies && !friends;
  }

  private capture(unit: UnitState): void {
    const captor = this.units
      .filter((entry) => entry.territory === unit.territory && entry.owner !== unit.owner)
      .sort((a, b) => a.id - b.id)[0];
    this.units = this.units.filter((entry) => entry.id !== unit.id);
    if (!captor) return;
    const player = this.players[captor.owner];
    if (player && !player.eliminated) player.standing += CAPTURE_STANDING;
  }

  private resolveCombat(): void {
    for (const territory of this.board.territories) {
      const present = this.units.filter((unit) => unit.territory === territory.id && unit.hp > 0);
      const sides = new Set(present.map((unit) => unit.owner));
      if (sides.size < 2) continue;
      const attackers = present.filter((unit) => !unit.routed).sort((a, b) => a.id - b.id);
      for (const attacker of attackers) {
        if (attacker.hp <= 0) continue;
        const target = present
          .filter((unit) => unit.owner !== attacker.owner && unit.hp > 0)
          .sort((a, b) => a.id - b.id)[0];
        if (!target) continue;
        const holds = (this.owners[territory.id] ?? -1) === target.owner;
        const damage = strikeDamage(
          PIECES[attacker.kind].attack,
          PIECES[target.kind].armor,
          territory.height,
          holds,
        );
        target.hp -= damage;
        if (target.hp < 0) target.hp = 0;
      }
    }
    const dead = new Set<number>();
    for (const unit of this.units) {
      if (unit.hp <= 0) {
        dead.add(unit.id);
        continue;
      }
      if (!unit.routed && unit.hp * 4 < unit.maxHp) {
        unit.routed = true;
        this.setFlee(unit);
      }
    }
    if (dead.size > 0) this.units = this.units.filter((unit) => !dead.has(unit.id));
  }

  private setFlee(unit: UnitState): void {
    const seat = this.players[unit.owner]?.seat;
    if (seat === undefined) return;
    const path = shortestPath(this.neighbors, unit.territory, seat) ?? [];
    unit.path = path;
    unit.progress = 0;
    const next = path[0];
    unit.edgeTicks = next === undefined ? 0 : this.edgeCost(unit, unit.territory, next);
  }

  private advanceBuilds(): void {
    for (const player of this.players) {
      if (!player.build || player.eliminated) continue;
      player.build.remaining -= 1;
      if (player.build.remaining > 0) continue;
      const piece = player.build.piece;
      player.build = null;
      const blocked =
        (this.owners[player.seat] ?? -1) !== player.id || this.countUnits(player.id) >= UNIT_CAP;
      if (blocked) {
        player.matter += PIECES[piece].cost;
        continue;
      }
      this.spawnUnit(player.id, piece, player.seat);
    }
  }

  private updateOwners(): void {
    for (const territory of this.board.territories) {
      const present = this.units.filter((unit) => unit.territory === territory.id && unit.hp > 0);
      const sides = [...new Set(present.map((unit) => unit.owner))].sort((a, b) => a - b);
      const sole = sides.length === 1 ? sides[0] : undefined;
      if (sole !== undefined) this.owners[territory.id] = sole;
    }
  }

  private payIncome(): void {
    for (const territory of this.board.territories) {
      const ownerId = this.owners[territory.id] ?? -1;
      if (ownerId < 0) continue;
      const player = this.players[ownerId];
      if (!player || player.eliminated) continue;
      if (territory.site === "works") player.matter += WORKS_INCOME;
      player.standing += holdingStanding(territory.height, territory.site);
    }
  }

  private eliminateLosers(): void {
    for (const player of this.players) {
      if (player.eliminated) continue;
      if ((this.owners[player.seat] ?? -1) === player.id) continue;
      player.eliminated = true;
      if (player.build) {
        player.matter += PIECES[player.build.piece].cost;
        player.build = null;
      }
      this.units = this.units.filter((unit) => unit.owner !== player.id);
    }
    if (this.over) return;
    const alive = this.players.filter((player) => !player.eliminated);
    if (alive.length <= 1) {
      this.over = true;
      this.endReason = "seat";
      this.winner = alive[0]?.id ?? null;
    }
  }

  private recoverRouted(): void {
    for (const unit of this.units) {
      if (!unit.routed) continue;
      const seat = this.players[unit.owner]?.seat;
      if (seat === undefined || unit.territory !== seat) continue;
      const enemies = this.units.some(
        (entry) => entry.territory === unit.territory && entry.owner !== unit.owner,
      );
      if (enemies) continue;
      unit.routed = false;
      unit.path = [];
      unit.progress = 0;
      unit.edgeTicks = 0;
      const half = Math.floor(unit.maxHp / 2);
      if (unit.hp < half) unit.hp = half;
    }
  }

  private remember(): void {
    for (const player of this.players) {
      const table = this.memory[player.id];
      if (!table) continue;
      for (const id of visibleTerritories(this, player.id)) {
        const presence = this.units.filter((unit) => unit.territory === id).length;
        table.set(id, {
          owner: this.owners[id] ?? -1,
          presence,
          tick: this.tick,
        });
      }
    }
  }

  private winnerByStanding(): number | null {
    const ranked = [...this.players].sort((a, b) => b.standing - a.standing || a.id - b.id);
    const top = ranked[0];
    const second = ranked[1];
    if (!top) return null;
    if (!second || top.standing > second.standing) return top.id;
    return null;
  }

  private edgeCost(unit: UnitState, from: number, to: number): number {
    return travelTicks(
      unit.kind,
      this.board.territories[from]?.height ?? 0,
      this.board.territories[to]?.height ?? 0,
    );
  }

  private countUnits(owner: number): number {
    return this.units.filter((unit) => unit.owner === owner).length;
  }
}

export function createMatch(config: MatchConfig): Match {
  return new Match(config);
}
