// npm run ask "question": prints one answer's four parts (A1), code path only.
// No model is passed, so it needs no API key and costs nothing (piece 3 item 10).
import { answer } from "../src/answer";

const question = process.argv.slice(2).join(" ").trim();
if (!question) {
  console.error('Usage: npm run ask "What does Zocks cost?"');
  process.exit(1);
}

const a = await answer(question);
console.log(`\n${a.lead}\n`);
for (const p of a.proof) console.log(`  ${p.tool ? `${p.tool}: ` : ""}"${p.quote}" (${p.recordId}, ${p.checked}, ${p.url})`);
for (const w of a.warnings) console.log(`  Note: ${w}`);
for (const d of a.disclosures) console.log(`  ${d}`);
console.log(`\nOn BAFA: ${a.links.map((l) => `${l.label} ${l.url}`).join(" | ")}`);
console.log(`Ask next: ${a.next.map((n) => n.label).join(" | ")}`);
console.log(`\n(${a.kind}, path ${a.path}, $${a.costUsd})`);
