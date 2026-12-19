import { describe, expect, it } from "vitest";
import { answer } from "../src/answer";

// Wrong answers found by test round 1 and the fresh review of piece 5. Expected words are copied from the 2026-12-19 snapshot.
const CALL = "compliance officer's call";

describe("answer: a tool approving its own work is an approval question, not a compliance one (5a)", () => {
  it.each([
    "Are Warrant posts automatically approved?",
    "Does Warrant automatically approve posts?",
    "Can Warrant posts be approved automatically?",
    "Are Warrant posts approved by a person first?",
    "Are Warrant posts approved by AI?",
  ])("quotes the auto-approval setting first for '%s'", async (question) => {
    const result = await answer(question);

    expect(result.proof[0].quote).toMatch(/^Auto-approval is an optional setting/);
    expect(result.lead).not.toContain(CALL);
  });

  it.each(["Is Warrant approved by FINRA?", "Is Warrant approved for broker-dealers?", "Is Warrant automatically approved by FINRA?"])("keeps the compliance sentence for '%s'", async (question) => {
    expect((await answer(question)).lead).toContain(CALL);
  });
});
