/**
 * Fails if a component spells out a colour or a size instead of using a token.
 *
 * The rule in CLAUDE.md is that no component hardcodes a dimension, a colour or
 * a type setting. That rule was quietly broken for a while — the sidebar and
 * topbar were built out of raw hex and bracketed pixels — so it is checked here
 * rather than trusted.
 *
 * Comments are exempt: a doc block recording what a Figma node says is the
 * point, not a violation. So is `tailwind.config.js`, which is where the values
 * are supposed to live.
 *
 *     npm run check:tokens
 */
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../src", import.meta.url));

function tsx(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = join(dir, e.name);
    if (e.isDirectory()) return e.name === "generated" ? [] : tsx(full);
    return e.name.endsWith(".tsx") ? [full] : [];
  });
}

const BANNED = [
  [/#[0-9A-Fa-f]{6}\b/, "raw hex — add it to the `ui` palette in tailwind.config.js"],
  [/\[\d+(?:\.\d+)?px\]/, "bracketed px — add it to `spacing` or `fontSize` in tailwind.config.js"],
  [/\bbg-white\b/, "bg-white — use bg-ui-card"],
];

const files = tsx(ROOT);
let bad = 0;

for (const file of files) {
  let inBlock = false;
  readFileSync(file, "utf8").split("\n").forEach((line, i) => {
    const trimmed = line.trim();
    const opens = trimmed.startsWith("/*");
    const comment = inBlock || opens || trimmed.startsWith("*") || trimmed.startsWith("//");
    if (opens && !trimmed.includes("*/")) inBlock = true;
    else if (trimmed.includes("*/")) inBlock = false;
    if (comment) return;

    for (const [re, why] of BANNED) {
      const hit = line.match(re);
      if (hit) {
        console.error(`${relative(ROOT, file)}:${i + 1}  ${hit[0]}  — ${why}`);
        bad++;
      }
    }
  });
}

console.log(bad === 0
  ? `check:tokens — ${files.length} files, no hardcoded values`
  : `check:tokens — ${bad} hardcoded value(s)`);
process.exit(bad === 0 ? 0 : 1);
