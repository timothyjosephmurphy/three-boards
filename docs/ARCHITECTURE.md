# Architecture

Milestone M0 is the repository shape. Milestone M1 is the simulation. The client is a local skirmish on top of that simulation so the board can be played. Hosted multiplayer is not in this branch.

## Packages

| Path               | Role                                                                                    |
| ------------------ | --------------------------------------------------------------------------------------- |
| `packages/content` | Piece stats, the balance numbers, and the board generator. Original data, CC BY-SA 4.0. |
| `packages/sim`     | The match. No DOM, no `Math.random`, no clock reads. MIT.                               |
| `apps/client`      | Vite and PixiJS 8. Draws the player view and sends orders. MIT.                         |
| `apps/sim-cli`     | Runs a short headless match and prints a hash.                                          |
| `apps/server`      | A static-asset config only. No match room.                                              |

The client imports the simulation and runs it on the page. A later match room is meant to run this same package.

## Determinism

- State is integers: strength, Matter, Standing, ticks, territory ids.
- Paths and strikes walk ids in sorted order.
- Orders for one tick apply by player id, then sequence number.
- The fixed board ignores the match seed. A seeded land consumes the seed in territory-id order.
- `hash()` is FNV-1a over a canonical text dump. Golden files live in `packages/sim/test/fixtures`.
- Re-running a script, or re-queueing the same orders in a different insertion order, must keep that hash.

`Math.random` and `Date.now` are not used in `packages/sim` or `packages/content`. The client may read `performance.now` to space frames. That value never enters the match.

## Fog

The match stores the full board. `view(player)` is the only picture the rival and the board drawing use for holdings, pieces, and sites. Outlines of every cell are drawn so the mosaic reads as a board. Unseen cells stay dark.

## Base path

The client is a static site. Vite's `base` is `BASE_PATH`, or `/` when that variable is unset.

```sh
pnpm dev
BASE_PATH=/three-boards/ pnpm build
```

The production build is what a path such as `tjm.art/three-boards/` would serve. Assets are referenced with that base. This branch does not deploy.

## What is deliberately absent

Elements, cards, philosophical pieces, living pieces, wagers, pacts, a fire edge, and a second and third board. Also any worker that would host a match. See `docs/DESIGN.md`.
