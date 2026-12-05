import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

const root = join(import.meta.dirname, "..");

const coined =
  /\b(azad|gurgeh|nicosar|flere-imsaho|mawhrin-skel|echronedal|klaff|chiark|marain|incandescence|stricken|four-colours|four-colors|full web|special circumstances|limiting factor|biotech)\b/i;

const culture = /\bculture\b/i;

/** Files that are allowed to name the inspiration or to forbid those names. */
const allow = new Set([
  "README.md",
  "ATTRIBUTION.md",
  "docs/LEGAL.md",
  "docs/PLAN.md",
  "docs/SOURCES.md",
  "apps/client/src/credits.ts",
]);

function filesUnder(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    if (entry === "node_modules" || entry === "dist" || entry === ".git") continue;
    const path = join(dir, entry);
    const stat = statSync(path);
    if (stat.isDirectory()) filesUnder(path, out);
    else out.push(path);
  }
  return out;
}

describe("provenance", () => {
  it("tags every rule bullet in the design", () => {
    const design = readFileSync(join(root, "docs/DESIGN.md"), "utf8");
    const bullets = design.split("\n").filter((line) => line.startsWith("- "));
    expect(bullets.length).toBeGreaterThan(20);
    const bare = bullets.filter(
      (line) =>
        !line.includes("[TEXT]") && !line.includes("[INSPIRED]") && !line.includes("[INVENTED]"),
    );
    expect(bare).toEqual([]);
  });

  it("keeps coined names out of the game and the code", () => {
    const hits: string[] = [];
    for (const path of filesUnder(root)) {
      const rel = relative(root, path);
      if (allow.has(rel) || rel === "tests/provenance.test.ts") continue;
      if (!/\.(ts|tsx|js|mjs|css|html|md|json|svg)$/.test(rel)) continue;
      if (rel === "pnpm-lock.yaml") continue;
      const text = readFileSync(path, "utf8");
      if (coined.test(text) || culture.test(text)) hits.push(rel);
    }
    expect(hits).toEqual([]);
  });

  it("does not keep a long quotation in the source", () => {
    const hits: string[] = [];
    for (const path of filesUnder(join(root, "packages")).concat(filesUnder(join(root, "apps")))) {
      const rel = relative(root, path);
      if (rel === "apps/client/src/credits.ts") continue;
      if (!rel.endsWith(".ts")) continue;
      const text = readFileSync(path, "utf8");
      for (const match of text.matchAll(/(['"`])(?:(?!\1)[^\n]){280,}\1/g)) {
        hits.push(`${rel}: ${match[0].slice(0, 40)}`);
      }
    }
    expect(hits).toEqual([]);
  });
});
