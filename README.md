# Three Boards

A free, open-source browser strategy game inspired by the game of Azad in Iain M. Banks's novel _The Player of Games_ (1988).

This is an unofficial fan work. It is not affiliated with, authorized, or endorsed by the Estate of Iain Banks or his publishers. It uses original rules, names and art, and quotes no text from the novel.

**Three Boards** is an unofficial, non-commercial fan work inspired by the game of Azad in _The Player of Games_ by Iain M. Banks (Macmillan, 1988). It is not affiliated with, authorized by, or endorsed by the estate of Iain Banks, his literary agents, or his publishers. All rules, names, art and code in this project are original unless stated. No text from the novel is reproduced. _The Player of Games_, and Iain M. Banks's characters, settings and terms, remain the property of their respective rights holders.

Acknowledgements: the Loncon 3 games track, and chapters by Ian Sturrock and Esther MacCallum-Stewart in _The Science Fiction of Iain M. Banks_ (Gylphi, 2018); Steve Cappelletti's fan project; scholarship by Sebastian Gualeni. This project copies none of their rules or text.

Made by TJ Murphy (Vermillion Aurora Productions).

## Licenses

- Code: [MIT](LICENSE)
- Original rules, data, and art: [CC BY-SA 4.0](CONTENT-LICENSE)

## This version

A local skirmish on one board, against a rival that sees only what its pieces see. You hold a seat, spend Matter from Works, and march Levies, Lancers, Wardens, and Observers. Standing at the clock, or the loss of a seat, ends the match.

Not in this version: a second and third board, cards, philosophical pieces, living pieces, wagers, pacts, and any hosted multiplayer. The server folder is a static-hosting note only.

## Play locally

```sh
pnpm install
pnpm test
pnpm dev
```

Open the URL Vite prints. Left-click selects your pieces in a territory. Right-click marches. Drag pans, the wheel zooms, and Space pauses.

## Build for a path on tjm.art

The client is a static site. Its base path is configurable and defaults to `/` for local play.

```sh
BASE_PATH=/three-boards/ pnpm build
```

The build is written to `apps/client/dist` with asset URLs under `/three-boards/`. This repository does not deploy that build.

## Layout

```
packages/content   piece and board data
packages/sim       deterministic match, golden replays
apps/client        PixiJS board
apps/sim-cli       headless hash
apps/server        static host scaffold only
docs/DESIGN.md     rules, each tagged
```

Rules and sources: `docs/DESIGN.md`, `docs/PROVENANCE.md`, `docs/LEGAL.md`.
