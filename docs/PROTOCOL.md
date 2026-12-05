# Orders

The match consumes orders. A later hosted game can carry the same objects. This milestone checks them inside the simulation, not on a socket.

```ts
type Command =
  | { tick: number; player: number; seq: number; type: "move"; unitId: number; dest: number }
  | { tick: number; player: number; seq: number; type: "hold"; unitId: number }
  | {
      tick: number;
      player: number;
      seq: number;
      type: "build";
      piece: "levy" | "lancer" | "warden" | "observer";
    };
```

- `tick` is the match tick the order belongs to. An order for an earlier tick is rejected.
- `player` is 0 for the person at the board and 1 for the rival in this build.
- `seq` breaks ties inside one tick. Lower sequence runs first after the player id sort.
- `move` paths from the piece's current territory. The destination must be a territory id.
- `hold` clears a path.
- `build` fields one piece at the player's Seat.

Rejected orders do not enter the queue. An order that was valid when queued and is stale when the tick runs (the piece is gone, or the player is out) is dropped.

The canonical hash includes orders still waiting, so a replay of the queue is part of the state.

What a player is allowed to know is `Match.view(player)`, not the full unit list. Enemy paths are blank in that view.
