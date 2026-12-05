# PLAN — "Three Boards" (working title): an open-source browser RTS inspired by *The Player of Games*

Status: **planning only, no code written.** Dec 4, 2026. Owner: TJ Murphy. Sources: see SOURCES.md (IDs like A3, F4, R2 below).
Not legal advice. T1–T13 in section 1.1 are book facts; TS1–TS5 are tech sources. Items tagged **[TEXT]** are drawn from what the novel reveals *according to secondary sources* and must be verified against a legitimate copy; **[INVENTED]** are our own design.

---

## 0. TL;DR

- The novel gives a **mood, a structure and a handful of fragments**, not rules. Banks never states a rule or a statistic (A1, F5). So this is an *inspired-by* game: we keep the book's structure (minor games, then three great boards in order), its piece families (military / resource / philosophical), living "biotech" pieces, element cards, alliances and backroom deals, symbolic-to-physical stakes, a fire-clock finale, and the idea that **how you play is a portrait of your philosophy** — and invent everything mechanical.
- **Name:** "Three Boards" (repo `three-boards`), subtitle line "A real-time strategy game inspired by *The Player of Games* by Iain M. Banks". Do **not** use "Azad" or "Culture" in the title, domain or repo name.
- **Licenses:** code **MIT** (AGPL-3.0 as the alternative), content/rules/art/audio **CC BY-SA 4.0**, plus an attribution/disclaimer block (section 2.4). No quotes, no cover art, no character names.
- **MVP:** single-player vs AI, one board, Prelude mini-game, 5 piece families, 4 elements, cards, fog of war, pacts with AI, one symbolic wager, post-match "Style Portrait". Online multiplayer is the next milestone, not MVP.
- **Tech:** TypeScript monorepo, deterministic headless sim package, PixiJS v8 client, Cloudflare Worker + Durable Object per match (server-authoritative, WebSocket hibernation), same sim runs in a Web Worker for single-player.
- **Size:** MVP ≈ 12–15k LOC, ~10–14 cloud-agent runs; full vision ≈ 28–35k LOC, ~30–40 runs (rough guess; see section 6).

---

## 1. What the book specifies vs. the gaps

### 1.1 Specified (per secondary sources; verify) 
| # | Fact (paraphrased) | Source |
|---|---|---|
| T1 | Azad is the empire's central institution: it decides rank, office and, at the top, who becomes emperor. A tournament runs once per "Great Year" (about six Culture years) with roughly 12,000 entrants whittled down by rounds. | A4, A3 |
| T2 | The game is a combination: several minor games (card games, dice/element matching) that build a player's resources and strategic orientation come first; the main play happens on three great boards in order — Origin, Form, Becoming — plus smaller boards. | A4, A3, F3, F5 |
| T3 | Boards are physical landscapes at least ~20 m across (one is described as ~500 m²), a mosaic of irregular coloured territories with hills built of stacked, tapering layers (pyramid ranges); players walk on them to move pieces. | A3, F4, A1 |
| T4 | Pieces represent military units, resources, even philosophical premises. Some are engineered biological constructs that change as they are used and handled; learners are told to sleep holding them to understand them. | A4, A3 |
| T5 | Number of players varies per game and changes tactics; players may cooperate or compete; temporary alliances are legal and backroom deals are used (against Gurgeh). A deal that lets one player win means others play below their best because it isn't their victory. | A4, A3, F2 |
| T6 | Chance matters: card/dice elements, random events, can swing results. Banks also states a design ideal of "simple rules plus chance" (quoted in A1). It is "not exclusively" a game of chance (A3). | A4, A1, A3 |
| T7 | Hidden information: concealed pieces exist in the Azad play (F5) and in the Culture games (Possession's hidden pieces, Stricken's beads in globes). | F5, R3, X1 |
| T8 | Stakes are physical and brutal: bets can require mutilation of the loser; a senior judge is forced into one against Gurgeh. | A4, R1 |
| T9 | Play style reveals philosophy; the game "embodies" the elite's preferences (caste, sex), so the "fair" tournament isn't. | A4, A3, P3 |
| T10 | Final games are held on a fire planet, timed so the play ends as a seasonal firestorm reaches the castle; the Emperor's side places cards representing fire into the game. | A4 |
| T11 | Gurgeh vs. Emperor: the Emperor's position is a model of the Empire — centralised, hierarchical, sacrificial; Gurgeh's instinctive style is the Culture's — decentralised, adaptive, patient, "peaceful until provoked"; he eventually plays the Culture militant. Banks says the last games can be set up as cooperation, "a beautiful song". | R2, R1, P2 |
| T12 | Scoring exists ("ahead in the score") but no numbers are ever given. | F5 |
| T13 | Games take days; mastering them takes decades. | A1 |

### 1.2 Not specified (we must invent)
Unit types and stats; what each of the three boards *does* mechanically; the map graph and movement; combat math; the element system (only "elements" are mentioned, not which ones or how they interact); card suits/effects; the economy; how biotechs evolve; how alliances are formalised; win/score formula; how simultaneity works (the book's games are turn-based, ours is real-time); turn/time structure; AI.

### 1.3 Culture games (minor-game inspiration)
Possession (hidden pieces on dialled cards, a "Heart" to capture), Stricken (3D web, concealed beads, pre-committed "Foretell" moves), Four-Colours (rotating pyramids), Full Web (simultaneous total capture), and Damage (Phlebas: stakes include people). Their *concepts* (hidden commitments, pre-committed foresight, total capture) become minigames and mechanics; their names and exact rules do not (see section 2.5).

### 1.4 Prior fan work (inspiration only, don't copy rules/tables)
Loncon 3 (2014): improv "Mornington Planet" Azad; "One-Night Strategic Azad" (Looney-Pyramids Risk-like with nested transforming pieces) (A1); Steve Cappelletti's rulebook-in-progress (F1/F2); no digital implementation found (F7, F4).

---

## 2. Naming, licensing and attribution

### 2.1 What we're dealing with
- Banks's text, characters, invented names and world remain under copyright (the estate; contact Curtis Brown Heritage per P2). Game *mechanics and ideas* are generally not copyrightable in the US/UK, but expression (text, art, distinctive names, characters, settings) is. I found **no published fan-work policy** from the estate.
- "Azad" is also an ordinary word in several languages ("free" in Persian/Hindi/Urdu) and a common name — trademark/search collision risk is not only about Banks. "The Culture" is a generic phrase; I did not search trademark registers (open task).

### 2.2 Name recommendation
| Option | Verdict |
|---|---|
| "Azad", "Game of Azad", "Azad RTS" | **Avoid.** Uses the book's central coined term; invites confusion with the novel/estate; weak SEO. |
| "Azad-inspired …", "Culture RTS" | Avoid in the *title*; fine as descriptive text in the About ("inspired by"). |
| **"Three Boards"** | **Recommended working title.** Descriptive, evokes the structure (three boards is a plot fact), not a coined word. Needs a quick trademark/app-store/GitHub collision check. |
| "Sovereign Machine", "The Long Game", "Great Board" | Reasonable alternates. ("Machine" nods to the in-universe meaning of Azad; fine as a common word.) |

Use "inspired by *The Player of Games* by Iain M. Banks" only descriptively (nominative use) in the README/About/credits, never as part of the product name, logo or domain.

### 2.3 Licenses
- **Code: MIT** (recommended). Frictionless for forks/contributors; TJ isn't depending on a commercial moat. **Alternative: AGPL-3.0-or-later** — forces anyone who hosts a modified server to publish changes; choose it if a closed commercial clone worries you. (Client code is delivered to browsers anyway, so AGPL mostly matters for server forks.) Dependencies (PixiJS, etc.) are MIT-compatible with either.
- **Content: CC BY-SA 4.0** for original rules text, card/unit data, UI art, music/sfx we create. Note: CC BY-SA 4.0 → GPLv3 compatibility is one-way; fine here.
- **TJ's paintings are a separate decision.** If used as in-game art under CC BY-SA, anyone could reuse and redistribute them. Recommend keeping his paintings **out of the open content license** (all rights reserved, licensed to this project only, listed in `ASSETS-EXCLUDED.md`) unless he wants otherwise. His standing rule applies anyway: no nude studies.
- Third-party fan work (Sturrock's tables, Cappelletti's rules) has unspecified licenses → inspiration only; no copying of numbers/tables/text.

### 2.4 Attribution and disclaimer block (README, About screen, credits)
> **Three Boards** is an unofficial, non-commercial fan work inspired by the game of Azad in *The Player of Games* by Iain M. Banks (Macmillan, 1988). It is not affiliated with, authorised by, or endorsed by the estate of Iain Banks, his literary agents, or his publishers. All rules, names, art and code in this project are original unless stated; no text from the novel is reproduced. "The Player of Games" and Iain M. Banks's characters, settings and terms remain the property of their respective rights holders.
> Acknowledgements: the Loncon 3 Azad games track and Ian Sturrock's and Esther MacCallum-Stewart's chapters in *The Science Fiction of Iain M. Banks* (Gylphi, 2018); Steve Cappelletti's fan Azad project; scholarship by Sebastian Gualeni. This project copies none of their rules or text.
> Code: MIT. Original rules, data, art and audio: CC BY-SA 4.0.

### 2.5 Things to avoid
- Quotes from the novel beyond brief, attributed, analytic quotation in docs (UK "fair dealing" is narrower than US fair use). In the *game*: zero quotes.
- Cover art, publisher logos, "Iain M. Banks" in marketing copy as a selling point, estate or publisher marks.
- Character/place/ship names (Gurgeh, Nicosar, Flere-Imsaho, Mawhrin-Skel, Echronedal, Castle Klaff, Limiting Factor, Chiark, Eä, Marain terms), coined institutions (Special Circumstances, Contact, "apex" sex class) and the Culture's name in marketing.
- Coined terms: "Azad", "Incandescence", the exact board names as proper nouns, "biotech" as a branded term (generic word; use "Strain" or "Living piece"), game names "Stricken"/"Possession"/"Full Web"/"Four-Colours".
- Replicating the novel's gendered caste/castration material. The game *comments* on it (see Wagers, 3.9) but doesn't implement it.
- Looney Labs trademarks ("Looney Pyramids") and the four-role colour scheme from the Loncon fan game.
- Using the unauthorised scan referenced in SOURCES X1.
- **Recommended:** a courtesy note to the estate's agent before public launch (optional; **needs TJ's OK; nothing has been sent** — a draft is in Appendix B).

---

## 3. Game design

Provenance tags: **[TEXT]** = from the novel's facts (T# refs to section 1.1); **[INSPIRED]** = loosely derived from a hint; **[INVENTED]** = ours. Numbers are starting values to be tuned in headless sims.

### 3.1 Structure of a Contest
- A **Contest** = **Prelude** + **three Boards** in sequence, state and score carrying over. [TEXT T2; carry-over INVENTED]
- Real-time throughout (the book's games are turn-based, but TJ asked for an RTS) [INVENTED]. Target ~30 min: Prelude 3 min, Board I 8, Board II 8, Board III 10 (ends by the Burn).
- Between phases, a short **Interlude**: wager and pact window, card redraw, Premise swap. [INVENTED, T5/T8 flavour]
- Working names for the boards (avoid the book's proper nouns): **Ground** (expansion/economy), **Pattern** (structure/maturation), **Crucible** (decisive war + Burn). The mapping of function to board is [INVENTED]; only the existence/order of three boards is [TEXT T2].
- Players: 2–4 in MVP (1 human + AI), up to 6 later. [TEXT T5: variable player count]

### 3.2 The Prelude (minor games) [TEXT T2 / INVENTED rules]
Three quick simultaneous minigames (each ≤ 60 s):
1. **Element Match** — each player gets a spread of element dice/tiles and races to match sets; result = starting Matter and which element decks you draw from. [INSPIRED by "elemental die matching", T2]
2. **Hidden Commitments** — secretly place up to 3 *Veiled* pieces on the coming map (revealed at will or when scouted). [INSPIRED by hidden pieces, T7]
3. **Premise Draft** — choose 1–2 Premises (3.4). [INSPIRED by philosophical-premise pieces, T4]
Result: starting forces, hand, Premises. Prelude can be skipped in quick-play ("standard draw").

### 3.3 Map and terrain [INSPIRED by T3]
- A **region graph**: 45–70 irregular territories (Voronoi-style shapes with distinct colours/patterns), ringed by edges for movement.
- **Terraces**: each territory has height 0–3, grouped into stepped "pyramid ranges". Height gives +vision, +defence, slower uphill movement, and is visible as stacked layers in the renderer. [TEXT T3 for the visual/structural idea; numbers INVENTED]
- Special sites: **Seat** (start, spawn), **Works** (Matter income), **Archive** (extra card slot/draws), **Shrine** (grants Standing for holding), **Veil** (hidden-piece cache). [INVENTED]
- The board is *large relative to the units* (many territories, long marches) to echo T3's scale feel; camera zoom shows the whole mosaic.

### 3.4 Resources [INVENTED]
- **Matter** — income from Works; builds pieces and plays cards. 
- **Standing** — the score currency (also staked in wagers, spent on pacts); gained from holdings and goals; **the winning measure**. [INSPIRED by T1/T12: score exists, tournament standing = rank]
- **Cards** — drawn on a timer (1 per 20 s, +Archive), hand ≤ 5, played with Matter.

### 3.5 Pieces (three families, per T4) 
**Forces (military)** [INVENTED stats; family TEXT T4]
| Piece | Role | Cost | Notes |
|---|---|---|---|
| Levy | cheap infantry | 2 | holds ground, element-tagged |
| Lancer | fast raider | 4 | bonus vs Bombard |
| Bombard | ranged siege | 5 | outranges, fragile |
| Warden | defender | 5 | big defence, slow |
| Observer | scout/vision | 3 | extends vision, plays 1 extra card per phase |
**Holdings (resource)** [family TEXT T4]: Works (income), Citadel (defence, spawn), Archive (card slot).
**Premises (philosophical)** [family TEXT T4; content INVENTED]: banner-like pieces attached to a territory or force. Examples: *Hierarchy* (commanders buff nearby units; units lose less morale under orders), *Network* (units linked to ≥2 allies get a bonus; no single point of failure), *Sacrifice* (casualties feed Standing and a temporary buff), *Concord* (pact benefits + Concord ending, 3.10), *Acquisition* (bonus on taking contested territory), *Patience* (bonus the longer a position is held). Each Premise also has a **goal** worth Standing at phase end — the objective "philosophy" you chose.
**Living pieces (the book's biotechs; we call them "Strains")** [TEXT T4; mechanics INVENTED]: start as a *Seed* and **mature through use** — branch decided by behaviour: stay & defend → Sentinel; attack & push → Raider; move with others/support → Weaver. Maturation takes several minutes of game time and is permanent. Neglect (starvation: out of supply range) can cause regression. **Attunement** replaces "sleeping with the pieces" [TEXT T4 flavour; INVENTED mechanic]: Strains kept in a player's control group and near their commander gain maturation faster, so *how you handle them* shapes them.

### 3.6 Elements and cards [elements TEXT T2 existence only; all else INVENTED]
- 4 elements in a cycle: **Ember → Gale → Tide → Stone → Ember** (each beats the next ×1.25, loses ×0.8; opposites ×1.0). Names are generic-original.
- Every piece carries an element; terrain can be element-aligned (+10% to matching).
- **Card suits** (each uses an element colour): 
  - *Tactic* (instant combat mods, e.g. +30% strength for one engagement),
  - *Terrain event* (scorch, flood, freeze, shield a region for N s) [INSPIRED by the finale where fire is placed via cards, T10],
  - *Intrigue* (reveal a Veiled piece, expose a Sealed pact, steal a card, "Foretell": commit a pre-set order that executes later at no APM) [INSPIRED by Stricken's pre-committed moves, R3],
  - *Growth* (accelerate a Strain, build a Holding).
- Randomness: card draws and element-match dice, with deck-counting possible (deck contents public, order hidden) to keep skill dominant. [INSPIRED T6]

### 3.7 Combat [INVENTED]
- Real-time, tick-based (10 Hz sim). Forces in the same territory or adjacent-in-range fight automatically; players issue move/attack/hold/retreat/target orders.
- Damage/s = Attack × element mod × height mod (+0.15/tier for defender) × Premise mods × card mods.
- **Morale/Rout**: below 25% strength a unit routs unless under Hierarchy; routed units flee and can be captured/"turned over".
- Casualty bookkeeping (kills, losses, retreats) feeds the Style Portrait.
- No friendly fire, no random miss rolls — randomness lives in cards, not combat.

### 3.8 Fog of war and hidden information [TEXT T7 existence; INVENTED mechanics]
- Vision radius per piece, plus terrace bonus; previously seen terrain remembered but stale.
- **Veiled pieces**: placed in the Prelude, invisible to opponents until revealed or scouted; reveal can trigger an ambush bonus. Up to 3 per player.
- **Sealed pacts** (3.9) are hidden from non-parties.
- Fog is enforced **server-side** in multiplayer (clients only receive what they can see).

### 3.9 Simultaneous multiplayer, diplomacy, alliances [TEXT T5; formalisation INVENTED]
- **Pacts** proposed from a fixed menu (no free text in MVP):
  - *Truce* (no attacks for N min), *Accord* (shared vision), *Concordat* (shared victory share; at most one pact member can be "Nominee").
  - **Open** or **Sealed**: Sealed pacts are invisible to non-parties [INSPIRED by backroom deals, T5].
- **Breaking** a pact is allowed but costs Standing and forfeits shared vision; it's visible to all afterward. (The book's society permits deals against a lone outsider; we let players choose treachery and pay for it.)
- **Nominee/kingmaker**: a Concordat can name one member as Nominee; others' Standing contributes partially to the Nominee's total; but members of a Concordat with a Nominee get a **motivation penalty** (their personal score counts less), mirroring "they won't play at their best for someone else's victory" [INSPIRED F2/T5]. Tunable.
- Diplomacy needs real-time cooperation: ping/draw-on-map and quick-messages; text chat optional later.

### 3.10 Win conditions and scoring [INVENTED, INSPIRED T11/T12]
- **Standing wins.** At the end of Board III (when the Burn closes), highest total Standing wins; Standing accumulates across boards from: territory × terrace value held at each phase-end, Works held, Shrines, Premise goals, wagers won, Strain maturation.
- **Seat capture** knocks a player out (their Standing freezes).
- **Concord ending** [INSPIRED by Banks's "cooperation, a beautiful song" — P2/T11]: if *all* surviving players ratify Concord before the Burn closes, the Contest ends in a shared result scored by *balance* (preserved pieces, matured Strains, evenness of holdings). It's rarely the winning path, but the **Style Portrait** rewards it as a distinct philosophy.
- **The Burn** [INSPIRED by T10]: Board III has a timer; a fire front moves in from the edges, removing territory each minute (reducing the playable area and forcing contact). Terrain-event cards can redirect it. Holdings in burned territory score nothing.

### 3.11 Stakes: symbolic wagers (non-gross) [TEXT T8 existence; INVENTED substitutions]
The book's wagers are bodily and brutal; we keep the *idea of real stakes* but make them symbolic and consensual:
- Before each Board, any player may propose a **Wager** from a menu: *Standing stake* (X points), *Premise forfeit* (loser's next Premise slot is locked), *Handicap* (loser starts next board with one fewer Citadel), *Public Pledge* (loser must display a named Premise banner), *Mark* (loser carries a cosmetic "Conceded" title on their profile for a few days; never humiliating or sexual).
- The opponent can accept, counter or decline. Declining costs a small Standing "caution". Wagers can't be forced. No nudity, mutilation or hate imagery, ever.
- Optional **"Imperial" flavour** in-world: a locked, tongue-in-cheek achievement for accepting the maximum wager — a nod to the horror the novel depicts, without depicting it.

### 3.12 Style → philosophy: the Style Portrait [TEXT T9/T11 concept; INVENTED metrics]
After a Contest (and live in a small HUD), telemetry maps play onto five axes:
| Axis | Measured from |
|---|---|
| **Pyramid ↔ Net** | centralisation of orders (share through few groups/commanders), number of independent fronts, dependence on one Citadel |
| **Expend ↔ Preserve** | losses per kill, retreat use, sacrifice buff use |
| **Possess ↔ Cultivate** | territory grabbed vs Strains matured/Holdings improved |
| **Candour ↔ Guile** | Sealed pacts, Veiled reveals, pacts broken |
| **Conflict ↔ Concord** | aggression ratio, Concord votes |
The portrait uses neutral language, not "good/evil". The Regent AI is pyramid/expend; the Weaver AI is net/preserve (3.14).
- **Mirror mechanic** (stretch goal): in a Contest vs an AI, the AI in Board III *adapts* toward your measured axes in earlier boards [INSPIRED: the Emperor's board modelled an empire; Gurgeh's modelled the Culture; the contest was ideological, R2].

### 3.13 Mini-games from the Culture games (later) [INSPIRED; names avoided]
- *Hidden Heart* (hidden-piece duel, grid + sealed placements) → optional 2-minute Prelude variant.
- *Web of Beads* (concealed values in globes, pre-committed "Foretell" moves) → Tutorial/puzzle mode.
- *Total Capture* → rare achievement: simultaneously hold every Works on a board.

### 3.14 AI opponents [INVENTED]
Utility-driven strategic layer + influence-map tactical layer, deterministic and fog-respecting (no cheating on vision).
| Persona | Style | Axes |
|---|---|---|
| **Regent** | centralised, sacrificial, relentless; spends Strains early; honors pacts only while useful | Pyramid / Expend / Possess / Guile |
| **Weaver** | decentralised, adaptive, patient, retaliates hard when attacked | Net / Preserve / Cultivate / Candour |
| **Broker** | pact-first, kingmaker, avoids open war until late | Net / mixed / Guile |
| **Zealot** | commits fully to one Premise and its goal | variable |
Difficulty = decision cadence, scouting discipline and macro efficiency; **not** resource cheating. Pact talk via the same fixed menu.

### 3.15 Accessibility, onboarding and tone [INVENTED]
Interactive tutorial (a *Web of Beads* style puzzle first), speed controls vs AI (0.5×/1×/2×), pause in single-player, colour-blind patterns on territories, option to disable wagers.

---

## 4. MVP vs later stages

### MVP (v0.1 — "Ground")
- Single-player vs 1–2 AI (Regent, Weaver), one fixed + one seeded random map (Ground-style).
- Prelude: Element Match only. Premises: 3. Forces: Levy, Lancer, Warden, Observer. Holdings: Works, Citadel.
- Elements (4), Cards: ~20 (Tactic + Terrain event).
- Fog of war, Veiled pieces (1 per player).
- Strains: one maturation branch pair (Sentinel/Raider).
- Pacts vs AI: Truce + Accord, open only.
- One symbolic wager type (Standing stake).
- Style Portrait (3 axes) at game end.
- Win: Standing at timer; Seat capture. No Burn, no multi-board.
- Procedural vector art; synth sfx; WebGL canvas; desktop browsers.
- Replays (input log + seed).

### Later
| Version | Adds |
|---|---|
| v0.2 | Online 1v1 via Durable Objects (room codes), reconnect, spectate link |
| v0.3 | 3–4 players, Sealed pacts, Concordat/Nominee, ping/quick-messages |
| v0.4 | Full three-Board Contest + Interludes + Burn, all wagers, 5-axis portrait |
| v0.5 | Strain tree complete, Intrigue cards incl. Foretell, Veiled up to 3, more AI personas |
| v0.6 | Mini-games (Hidden Heart, Web of Beads), tutorial/campaign "Tournament" ladder |
| v0.7 | Accounts/ratings (optional), replay sharing (R2), mobile layout, i18n |
| v1.0 | Content pass (art/audio with TJ's direction), balance via headless sims, docs for modding |
| Stretch | Three.js "walk the board" 3D view (TJ has 3D gallery experience), LLM-flavoured AI banter, VR/WebXR (echoing F4) |

---

## 5. Tech plan

### 5.1 Stack
- **TypeScript everywhere**, pnpm workspaces monorepo, Vite for the client, Vitest, Playwright, ESLint/Prettier.
- **Rendering: PixiJS v8** (current 8.23.0, TS4). Fits an RTS where the sim is separate from rendering; draws territory polygons, terraces (layered shading), sprites/vector units, fog mask. Phaser 4.2.1 (TS5) is a viable alternative (more batteries: scenes/input/audio) but brings its own game-object model we don't need. WebGL by default (PixiJS still marks WebGPU experimental).
- **Sim:** pure TS package, no DOM, no `Math.random`, no `Date.now`; integer or fixed-point math (Q16.16) for positions; seeded PRNG (PCG/mulberry32); stable iteration order; 10 Hz tick; golden-replay tests. Same package runs: in a Web Worker (single-player), in the Durable Object (online), in Node (headless balance/AI soak tests).
- **Server:** Cloudflare Worker (routing, room codes) + **Durable Object `Contest`** per match, using **WebSocket Hibernation API** for lobby/idle periods (TS1) and an in-DO tick loop while a match runs.
- **Storage:** DO SQLite for match snapshot + input log (reconnect = snapshot + tail); **R2** for finished replays; **D1** (optional, v0.7) for profiles/ratings.

### 5.2 Multiplayer model: server-authoritative, not lockstep
| | Lockstep (clients run the sim) | Server-authoritative (DO runs sim) |
|---|---|---|
| Fog of war | clients hold full state → map hacks | server filters per player — **fits our hidden info/Sealed pacts** |
| Bandwidth | tiny | small (≤6 players × ≤300 entities; delta snapshots) |
| Determinism | strictly required | still desirable (replays, local sim) but desync is not fatal |
| Cheating | hard | easy to prevent |
| Latency feel | input delay | server tick 100 ms + interpolation; OK for an RTS |
**Choice: server-authoritative**, with the *same* deterministic sim code for single-player/replays. Commands are `{tick, player, type, args}` validated on the server. Client-side prediction is not needed in v0.x.
- Cost sketch (TS2): a 30-min match ≈ 1,800 s × 128 MB ≈ 225 GB-s of duration; messages ≈ 4 players × 2 msg/s × 1,800 s = 14,400 incoming → billed as ~720 requests. On the Workers **Free** plan (13,000 GB-s/day, 100k req/day, SQLite DOs only) that's roughly **50+ matches/day for free**; paid plan is $5/mo minimum with large headroom. Per-match cost is cents or less. (Estimate; verify at build.)

### 5.3 Repo layout
```
three-boards/
  README.md  ATTRIBUTION.md  NOTICE  CONTRIBUTING.md  CODE_OF_CONDUCT.md
  LICENSE (MIT)  LICENSE-CONTENT (CC BY-SA 4.0)  ASSETS-EXCLUDED.md
  docs/
    DESIGN.md           # rules with [TEXT]/[INSPIRED]/[INVENTED] provenance tags
    PROVENANCE.md       # claim -> source table (public-safe sources only)
    LEGAL.md            # naming, licensing, do/don't list
    ARCHITECTURE.md  BALANCE.md  PROTOCOL.md
  packages/
    sim/                # deterministic core: map, orders, combat, cards, strains, pacts, scoring
    content/            # JSON/TS data: pieces, cards, premises, maps (CC BY-SA)
    ai/                 # personas, utility AI, influence maps
    protocol/           # message types + validators (zod) + codecs
    portrait/           # telemetry -> Style Portrait
  apps/
    client/             # Vite + PixiJS: renderer, HUD, input, audio, screens
    server/             # Worker + Contest DO + lobby; wrangler.jsonc
    sim-cli/            # headless AI-vs-AI soak, balance telemetry
    docs-site/          # (optional) static docs/rules explainer
  tests/e2e/            # Playwright smoke
  .github/workflows/    # ci.yml (lint, unit, replay goldens), deploy.yml
```

### 5.4 Quality gates
- Determinism: golden replay hashes in CI; fail on drift.
- AI soak: 1,000 headless AI-vs-AI games per PR to catch crashes, stalemates, runaway economies.
- Balance: nightly 10k-game sweep produces win-rate by persona/element/premise.
- Playwright: boot, start a skirmish, issue orders, finish a match.
- A **provenance lint**: every rule in `DESIGN.md` carries a tag; no quoted book text in repo (grep for long strings in CI).

---

## 6. Milestones and size estimate (rough; for a Cursor cloud agent)

Assumptions: one agent run ≈ one well-scoped PR with tests; I have not priced runs.
| M | Scope | LOC (TS) | Runs |
|---|---|---|---|
| M0 | Repo scaffold, licences, CI, docs skeleton, wrangler config | 1–1.5k | 1 |
| M1 | Sim core: map graph, movement, combat, economy, fog, golden tests | 4–5k | 2–3 |
| M2 | Client renderer + HUD + input (Pixi), local skirmish via worker | 4–5k | 2–3 |
| M3 | Elements, cards, Premises, Strains, Veiled pieces | 3–4k | 2–3 |
| M4 | AI personas (Regent, Weaver), pacts-with-AI, wager, Style Portrait | 3–4k | 2–3 |
| **MVP (M0–M4)** | | **~12–15k** | **~10–14** |
| M5 | Durable Object multiplayer, rooms, reconnect, replays to R2 | 2–3k | 2–3 |
| M6 | 3–4 players: Sealed pacts, Concordat/Nominee, pings | 2–3k | 2–3 |
| M7 | Three-board Contest, Interludes, Burn, full wagers | 3–4k | 3–4 |
| M8 | Prelude minigames, tutorial, balance sweeps, accessibility | 3–4k | 3–4 |
| M9 | Art/audio pass, polish, launch docs | 2–3k + assets | 2–4 |
| **Full v1.0** | | **~28–35k** | **~25–35** |
Calendar: MVP ≈ 2–3 weeks wall-clock with TJ playtesting between runs; v1.0 ≈ 2–3 months. Biggest risks: balance/tuning, RTS pathing and unit-count performance (mitigate with region-graph movement rather than free pathfinding), and keeping the sim deterministic.
Expensive items to defer (per TJ's "plan before expensive stuff"): custom art, music, 3D board view, LLM features, large-scale balance sweeps.

---

## 7. Hosting (open question)
- **Recommended: a subdomain** (e.g. `play.tjm.art` or `boards.tjm.art`) served by Workers static assets + the Contest DO on TJ's Cloudflare account. *Assumption, unverified:* `tjm.art/products/...` URLs look like a Shopify-style store; if so, a **subpath** (`tjm.art/boards`) would need a Worker route in front of the store and is more fragile.
- **Own domain** is the cleanest for an open-source community project and separates it from TJ's art business; cost ≈ a domain registration. Keep the project branding neutral (no "Azad").
- Open-source home: GitHub repo (TJ's account or a project org); decide before M0.

---

## 8. Decisions TJ needs to make
1. **Name & license:** approve "Three Boards" as the working title (not "Azad"), and code license **MIT** (recommended) vs **AGPL-3.0**; content **CC BY-SA 4.0**.
2. **Estate courtesy note:** send a short courtesy/heads-up to Curtis Brown Heritage before public launch? (recommended, optional; needs his OK; draft in Appendix B.)
3. **First deliverable:** single-player vs AI first (recommended, cheapest to prove the fun) or online multiplayer first?
4. **Art direction & his paintings:** abstract vector look for MVP, then decide whether his watercolor style informs terrain textures — and whether any paintings go in at all (they'd be excluded from CC BY-SA by default).
5. **Hosting:** subdomain (recommended) vs subpath of tjm.art vs its own domain, and which GitHub account hosts the repo.
Also (not a decision but a prerequisite): borrow/buy a legal copy of the novel so the `[TEXT]` tags can be verified.

---

## Appendix A — Cloud-agent task brief (for after approval)
"Create `three-boards` per PLAN.md section 5.3. Start with M0 and M1 only. No quoted book text, no coined proper nouns from the novel, tag every rule in docs/DESIGN.md as [TEXT]/[INSPIRED]/[INVENTED]. Sim must be deterministic with golden replays. Stop for review after M1."

## Appendix B — Draft courtesy note to the estate agent (NOT SENT; needs TJ's approval)
To: heritage@curtisbrown.co.uk (Norah Perkins, Curtis Brown Heritage — per P2)
Subject: Non-commercial fan game inspired by The Player of Games — heads-up
Body: Hello Ms Perkins — I'm TJ Murphy, an artist and developer. I'm building a free, open-source browser strategy game, working title "Three Boards," inspired by the game in Iain M. Banks's *The Player of Games*. It uses original rules, art and names, quotes nothing from the novel, doesn't use the novel's characters or the word "Azad" in its name, and carries a clear disclaimer that it is unofficial and not endorsed by the estate. I wanted to let you know and ask whether the estate has any preferences or concerns. Happy to share the credits text. Thank you — TJ
