import { defineConfig } from "vite";

// BASE_PATH=/three-boards/ pnpm build   serves the static client under that path.
const base = process.env.BASE_PATH || "/";

export default defineConfig({
  base,
  server: {
    host: "0.0.0.0",
    port: 5173,
    strictPort: true,
  },
  preview: {
    host: "0.0.0.0",
    port: 4173,
  },
});
