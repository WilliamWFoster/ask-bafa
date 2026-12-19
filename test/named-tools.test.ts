import { describe, expect, it } from "vitest";
import { answer, type Generate } from "../src/answer";

// Third review of piece 4: every tool named is answered for, except one that is plainly only the asker's own setup.
const neverCalled: Generate = async () => {
  throw new Error("the model must not be called");
};
const idsOf = async (question: string, kind: "tool" | "pricing") => {
  const { recordIds } = await answer(question, { generate: neverCalled });
  return [...new Set(recordIds.filter((id) => id.startsWith(`${kind}:`)).map((id) => id.split(":")[1]))].sort();
};

describe("answer: 'it' that stands for nothing never picks the setup tool (item 1)", () => {
  it.each([
    ["We use Redtail. What does it cost to add Zocks?", ["zocks"]],
    ["We use Redtail. How much would it cost to bring in Zocks?", ["zocks"]],
    ["Our CRM is Redtail, what would it cost us to add Zocks?", ["zocks"]],
    // "It" is the tool the asker uses.
    ["We use Redtail. What does it cost?", ["redtail"]],
    ["Our CRM is Redtail. How much is it?", ["redtail"]],
    // It could be either, so both are priced.
    ["We use Redtail. Is it free, or is Zocks?", ["redtail", "zocks"]],
  ])("prices the right tools for '%s'", async (question, slugs) => {
    expect(await idsOf(question, "pricing")).toEqual(slugs);
  });

  it.each([
    ["We use Redtail. Is it safe to put client data in Zocks?", ["zocks"]],
    ["We're on Redtail. Would it be safe to keep client data in Zocks?", ["zocks"]],
    ["We use Redtail. Is it secure?", ["redtail"]],
    // Not plainly a setup, or a comparison with it.
    ["Should we use Zocks, or is Jump more secure?", ["jump", "zocks"]],
    ["We use Zocks. Is Jump more secure?", ["jump", "zocks"]],
  ])("quotes the right records for '%s'", async (question, slugs) => {
    expect(await idsOf(question, "tool")).toEqual(slugs);
  });
});
