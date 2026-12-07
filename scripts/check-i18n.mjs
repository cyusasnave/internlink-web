// Fails when a string passed to t("...") has no French translation in src/lib/fr.ts.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const files = [];
const walk = (dir) => {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(ts|tsx)$/.test(f) && !p.endsWith("fr.ts")) files.push(p);
  }
};
walk("src");

const fr = readFileSync("src/lib/fr.ts", "utf8");
const keys = new Set([...fr.matchAll(/^\s*"((?:[^"\\]|\\.)*)":/gm)].map((m) => m[1]));
const missing = new Set();
for (const f of files) {
  const src = readFileSync(f, "utf8");
  for (const m of src.matchAll(/\bt\(\s*"((?:[^"\\]|\\.)*)"/g)) if (!keys.has(m[1])) missing.add(`${m[1]}  (${f})`);
}
if (missing.size) {
  console.error(`Missing French text for ${missing.size} string(s):\n` + [...missing].join("\n"));
  process.exit(1);
}
console.log(`French covers every t() string in ${files.length} files.`);
