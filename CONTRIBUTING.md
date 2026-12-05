# Contributing

## Run

```sh
pnpm install
pnpm test
pnpm dev
```

`pnpm dev` serves the local skirmish. The simulation tests do not need a browser.

## Simulation rules

- Keep `packages/sim` and `packages/content` free of `Math.random`, `Date.now`, and the DOM.
- Iterate pieces and territories in id order.
- If you change a result the golden replay covers, regenerate it with `UPDATE_GOLDEN=1 pnpm exec vitest run packages/sim/test/replay.test.ts` and commit the fixture.
- Two runs of the same orders and seed must hash the same.

## Words and rules

- Do not add quotations from the novel.
- Do not add coined proper nouns from the novel to the interface or the code. The forbidden list is in `docs/LEGAL.md`. The attribution paragraph is the exception, and it already exists.
- Every rule bullet in `docs/DESIGN.md` needs a `[TEXT]`, `[INSPIRED]`, or `[INVENTED]` tag.
- `pnpm test` runs that check.

## Licenses

Code changes stay MIT. New rules, stats, names, and visual design stay CC BY-SA 4.0. Do not add paintings.
