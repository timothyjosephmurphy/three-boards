import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["packages/sim/test/**/*.test.ts", "tests/**/*.test.ts"],
  },
});
