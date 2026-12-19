import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { runRound } from "../scripts/round";

// Test round 1 ("Testing and gate", William, Dec 16, 2026): every question goes through answer() on the code path.
describe("npm run round", () => {
  it("returns each question's id, text and tier with the whole answer, in order", async () => {
    const rows = await runRound([
      { id: "a", question: "What does Zocks cost?", tier: 2 },
      { id: "b", question: "Is Mili SOC 2 certified?", tier: 1 },
    ]);

    expect(rows.map((r) => [r.id, r.question, r.tier])).toEqual([
      ["a", "What does Zocks cost?", 2],
      ["b", "Is Mili SOC 2 certified?", 1],
    ]);
    expect(rows[0].answer.lead).toContain("Zocks publishes its prices.");
    expect(rows[1].answer.proof[0].recordId).toBe("tool:mili");
    expect(rows.every((r) => r.answer.path === "A" && r.answer.costUsd === 0)).toBe(true);
  });

  it("stops on a question with no tier, so a Tier 1 row cannot go missing from the gate", async () => {
    const untagged = { id: "p1-q3", question: "What does Zocks cost?" } as never;

    await expect(runRound([untagged])).rejects.toThrow("p1-q3");
  });

  it("reads the questions file and writes the rows file, with no API key", () => {
    const dir = mkdtempSync(join(tmpdir(), "round-"));
    const [questions, out] = [join(dir, "questions.json"), join(dir, "out.json")];
    writeFileSync(questions, JSON.stringify([{ id: "a", question: "What does Zocks cost?", tier: 2, status: "unlabeled Claude draft" }]));

    execFileSync(process.execPath, ["--import", "tsx", "scripts/round.ts", questions, out], { env: { ...process.env, ANTHROPIC_API_KEY: "" } });

    const rows = JSON.parse(readFileSync(out, "utf8"));
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ id: "a", question: "What does Zocks cost?", tier: 2, answer: { kind: "answer", path: "A" } });
  }, 30_000);
});
