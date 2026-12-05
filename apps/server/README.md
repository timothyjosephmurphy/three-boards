# Server scaffold

This folder is the later home of the match worker. Nothing here runs a match.

The current game is a local skirmish: the browser runs the same simulation package the worker will run. Hosting, when it happens, is a static build of `apps/client` on a path such as `tjm.art/three-boards/`.

```sh
BASE_PATH=/three-boards/ pnpm build
```

`wrangler.jsonc` points at that build. It does not define a match room. Do not deploy from this milestone.
