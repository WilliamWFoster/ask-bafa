// Copies the live site's tool and pricing data into snapshot/ as a dated, read-only copy.
// Reads from the site's origin/main with `git show`, so a local branch or uncommitted
// edit in the site repo can never leak into the snapshot, and the site checkout is untouched.
// Usage: npm run snapshot -- [path-to-site-repo]   (default: ../site)
import { execFileSync } from "node:child_process";
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const site = resolve(root, process.argv[2] ?? "../site");
const ref = "origin/main";
const files = ["src/data/tools.ts", "src/data/pricing.ts"];
const git = (...args) => execFileSync("git", ["-C", site, ...args], { encoding: "utf8" });

git("fetch", "--quiet", "origin", "main");
const commit = git("rev-parse", "--short", ref).trim();
const now = new Date();
const date = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, "0")).join("-");

const outDir = join(root, "snapshot");
mkdirSync(outDir, { recursive: true });
for (const file of files) {
  const source = git("show", `${ref}:${file}`);
  const eol = source.includes("\r\n") ? "\r\n" : "\n";
  const header = [
    `// READ-ONLY SNAPSHOT of bestaiforadvisors ${file} at ${ref} ${commit}, taken ${date}.`,
    "// Do not edit. Re-run `npm run snapshot` to refresh.",
    "",
    "",
  ].join(eol);
  writeFileSync(join(outDir, file.split("/").pop()), header + source);
}
writeFileSync(
  join(outDir, "meta.ts"),
  `// Written by scripts/snapshot.mjs. Do not edit.\nexport const SNAPSHOT = { date: "${date}", siteRef: "${ref}", siteCommit: "${commit}" } as const;\n`,
);
console.log(`Snapshot ${date} from site ${ref} ${commit}`);
