// npm run round -- <questions.json> <out.json>: runs a test round's questions through answer(), code path only.
// No model is passed, so it needs no API key and costs nothing.
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { answer, type Answer } from "../src/answer";

export type RoundQuestion = { id: string; question: string; tier: 1 | 2 | 3 };
export type RoundRow = RoundQuestion & { answer: Answer };

export async function runRound(questions: RoundQuestion[]): Promise<RoundRow[]> {
  const untagged = questions.filter((q) => !q.id || !q.question?.trim() || ![1, 2, 3].includes(q.tier));
  if (untagged.length > 0) throw new Error(`Each question needs an id, a question and a tier (1, 2 or 3). Fix: ${untagged.map((q) => q.id ?? JSON.stringify(q)).join(", ")}`);
  const rows: RoundRow[] = [];
  for (const { id, question, tier } of questions) rows.push({ id, question, tier, answer: await answer(question) });
  return rows;
}

// Only when run as a command, not when a test imports runRound.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [questionsPath, outPath] = process.argv.slice(2);
  if (!questionsPath || !outPath) {
    console.error("Usage: npm run round -- <questions.json> <out.json>");
    process.exit(1);
  }
  const rows = await runRound(JSON.parse(readFileSync(questionsPath, "utf8")));
  writeFileSync(outPath, JSON.stringify(rows, null, 2) + "\n");
  console.log(`Wrote ${rows.length} answers to ${outPath}`);
}
