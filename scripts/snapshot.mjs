// Copies the site's tool and pricing data into snapshot/ as a dated, read-only copy.
// Ask BAFA never edits site data: it only reads this snapshot.
// Usage: npm run snapshot -- [path-to-site-repo]   (default: ../site)
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, resolve } from "node:path";

const site = resolve(process.argv[2] ?? "../site");
const files = ["src/data/tools.ts", "src/data/pricing.ts"];
const git = (...args) => execFileSync("git", ["-C", site, ...args], { encoding: "utf8" }).trim();

if (git("status", "--porcelain", "--", ...files)) {
  console.error("Site data has uncommitted changes. Commit or stash them first so the snapshot matches a commit.");
  process.exit(1);
}

const commit = git("rev-parse", "--short", "HEAD");
const date = new Date().toISOString().slice(0, 10);
const header = `// READ-ONLY SNAPSHOT of bestaiforadvisors ${"<file>"} at commit ${commit}, taken ${date}.\n// Do not edit. Re-run \`npm run snapshot\` to refresh.\n\n`;

mkdirSync("snapshot", { recursive: true });
for (const file of files) {
  const name = file.split("/").pop();
  writeFileSync(join("snapshot", name), header.replace("<file>", file) + readFileSync(join(site, file), "utf8"));
}
writeFileSync(
  join("snapshot", "meta.ts"),
  `// Written by scripts/snapshot.mjs. Do not edit.\nexport const SNAPSHOT = { date: "${date}", siteCommit: "${commit}" } as const;\n`,
);
console.log(`Snapshot ${date} from site commit ${commit}`);
