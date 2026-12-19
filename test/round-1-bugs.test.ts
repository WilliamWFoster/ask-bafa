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

describe("answer: an everyday word beside a tool's name is not a tool (5b)", () => {
  const slugs = async (question: string) => (await answer(question)).recordIds.filter((id) => id.startsWith("tool:")).sort();

  it.each([
    ["Will CAIS pave the way into alternatives, and what does it cost?", ["tool:cais"]],
    ["Does Redtail warrant the price?", ["tool:redtail"]],
    ["Is Zocks free, or just a plain vanilla notetaker?", ["tool:zocks"]],
    // Typed as names.
    ["Is Zocks cheaper than jump?", ["tool:jump", "tool:zocks"]],
    ["does jump work with Redtail?", ["tool:jump", "tool:redtail"]],
    ["is zocks cheaper than jump?", ["tool:jump", "tool:zocks"]],
    ["what does pave cost?", ["tool:pave"]],
    ["What do CAIS and Pave cost?", ["tool:cais", "tool:pave"]],
  ])("%s", async (question, ids) => {
    expect(await slugs(question)).toEqual(ids);
  });
});
