// Copies the live site's directory data into snapshot/ as a dated, read-only copy.
// Reads from the site's origin/main with `git show`, so a local branch or uncommitted
// edit in the site repo can never leak into the snapshot, and the site checkout is untouched.
// Files keep the site's own layout under src/ (src/data/tools.ts -> snapshot/data/tools.ts), so
// the site's "@/..." imports resolve through one alias ("@/*" -> snapshot/*, in tsconfig.json and
// vitest.config.ts). Every file the roots import is copied too, found by following the imports.
// Usage: npm run snapshot -- [path-to-site-repo]   (default: ../site)
import { execFileSync } from "node:child_process";
import { writeFileSync, mkdirSync, rmSync } from "node:fs";
import { dirname, join, posix, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const site = resolve(root, process.argv[2] ?? "../site");
const ref = "origin/main";
// The files Ask BAFA reads (checklist piece 1). Their imports are followed automatically.
const roots = [
  "src/data/tools.ts",
  "src/data/pricing.ts",
  "src/data/consolidation.ts",
  "src/data/segments.ts",
  "src/data/stacks.ts",
  "src/data/relationships.ts",
  "src/data/roundups/index.ts",
];
// One data file imports a disclosure sentence from the site's React UI folder. Copying that folder
// would need React here, so only its exported string constants are copied, word for word, into a
// generated module. Any other import outside the site's .ts files stops the snapshot instead of guessing.
const STRING_ONLY = { "@/compliance-ui": "src/compliance-ui/GreenboardDisclosure.tsx" };

const git = (...args) => execFileSync("git", ["-C", site, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
const show = (file) => {
  try {
    return git("show", `${ref}:${file}`);
  } catch {
    return null;
  }
};

git("fetch", "--quiet", "origin", "main");
const commit = git("rev-parse", "--short", ref).trim();
const now = new Date();
const date = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, "0")).join("-");

// Follow imports from the roots. Package imports (no "@/" or "./") are not allowed: the copy must
// compile on its own.
const files = new Map();
const generated = new Map();
const queue = [...roots];
while (queue.length) {
  const file = queue.shift();
  if (files.has(file)) continue;
  const source = show(file);
  if (source === null) throw new Error(`${file} is not in the site's ${ref}`);
  files.set(file, source);
  for (const [, spec] of source.matchAll(/from\s+"([^"]+)"/g)) {
    if (STRING_ONLY[spec]) {
      generated.set(spec, STRING_ONLY[spec]);
      continue;
    }
    const base = spec.startsWith("@/") ? `src/${spec.slice(2)}` : spec.startsWith(".") ? posix.join(posix.dirname(file), spec) : null;
    if (!base) throw new Error(`${file} imports the package "${spec}"; the snapshot cannot copy it`);
    const target = [`${base}.ts`, `${base}/index.ts`].find((c) => show(c) !== null);
    if (!target) throw new Error(`${file} imports "${spec}", which is not a .ts file in the site (a .tsx needs React)`);
    queue.push(target);
  }
}

// Read every generated module's source before snapshot/ is deleted, so a failure leaves it untouched.
const constants = new Map();
for (const [spec, file] of generated) {
  const source = show(file);
  if (source === null) throw new Error(`${file} is not in the site's ${ref}`);
  const consts = [...source.matchAll(/^export const [A-Z_]+ =\s*\r?\n?\s*"(?:[^"\\]|\\.)*";/gm)].map((m) => m[0]);
  if (consts.length === 0) throw new Error(`no string constants found in ${file}`);
  constants.set(spec, consts);
}

const outDir = join(root, "snapshot");
rmSync(outDir, { recursive: true, force: true });
const write = (rel, text) => {
  const out = join(outDir, rel);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, text);
};
const header = (file, eol) =>
  [`// READ-ONLY SNAPSHOT of bestaiforadvisors ${file} at ${ref} ${commit}, taken ${date}.`, "// Do not edit. Re-run `npm run snapshot` to refresh.", "", ""].join(eol);

for (const [file, source] of files) {
  write(file.replace(/^src\//, ""), header(file, source.includes("\r\n") ? "\r\n" : "\n") + source);
}
for (const [spec, consts] of constants) {
  write(`${spec.slice(2)}/index.ts`, header(`${STRING_ONLY[spec]} (exported string constants only)`, "\n") + consts.join("\n\n") + "\n");
}
write(
  "meta.ts",
  `// Written by scripts/snapshot.mjs. Do not edit.\nexport const SNAPSHOT = { date: "${date}", siteRef: "${ref}", siteCommit: "${commit}" } as const;\n`,
);
console.log(`Snapshot ${date} from site ${ref} ${commit}: ${files.size} files, ${generated.size} generated`);
