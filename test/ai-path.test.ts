import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { answer, type Generate } from "../src/answer";

// Recorded reply from one real call (S1). Until William runs `npm run eval:live`,
// the fixture's status is "placeholder until recorded".
const fixture = JSON.parse(readFileSync(new URL("./fixtures/zocks-best-for.json", import.meta.url), "utf8"));
const recordedGenerate: Generate = async () => fixture.reply;

// Expected values come from the Zocks record in the 2026-12-13 snapshot
// (bestFor: "Firms that want deep CRM integrations"), not from the code under test.
describe("answer: AI path (design C)", () => {
  it("answers 'What is Zocks best for?' from the Zocks record, cited by code, with a cost", async () => {
    const result = await answer("What is Zocks best for?", { generate: recordedGenerate });

    expect(result.path).toBe("C");
    expect(result.text).toContain("CRM integrations");
    expect(result.citations).toEqual(
      expect.arrayContaining([expect.objectContaining({ url: "https://bestaiforadvisors.com/tools/zocks/" })]),
    );
    expect(result.costUsd).toBeGreaterThan(0);
    expect(Number.isFinite(result.latencyMs)).toBe(true);
  });
});
