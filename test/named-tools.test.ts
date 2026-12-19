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

describe("answer: no named tool is dropped without a word (item 4)", () => {
  it.each([
    ["Is client data safe in Zocks, and is Jump SOC 2 certified?", ["jump", "zocks"]],
    ["Is Zocks SOC 2 certified, and is it safe to put client data in Jump?", ["jump", "zocks"]],
    ["Does Jump need my approval to write to Redtail?", ["jump", "redtail"]],
  ])("answers '%s' for both, each quote with its tool", async (question, slugs) => {
    const { recordIds, proof } = await answer(question, { generate: neverCalled });

    expect(recordIds.filter((id) => id.startsWith("tool:")).map((id) => id.slice(5)).sort()).toEqual(slugs);
    for (const p of proof) expect(p.tool).toBeTruthy();
  });

  it.each([
    ["Is Zocks free and is Jump expensive?", ["jump", "zocks"]],
    ["How much is Zocks and how much would Jump be?", ["jump", "zocks"]],
    // Capitalized, it is the tool and not the everyday phrase.
    ["Is Trust and Will or Income Lab cheaper?", ["income-lab", "trust-and-will"]],
    ["Is there a free trial of Zocks, and what does Jump cost?", ["jump", "zocks"]],
    // The rest asks about something else.
    ["What does Zocks cost, and is Jump encrypted?", ["zocks"]],
    ["What does Zocks cost, and does it sync with Redtail?", ["zocks"]],
  ])("prices the right tools for '%s'", async (question, slugs) => {
    expect(await idsOf(question, "pricing").then((ids) => ids.filter((s) => slugs.includes(s)))).toEqual(slugs);
    expect((await answer(question)).text.split(" pricing, from").length - 1).toBe(slugs.length);
  });
});

describe("answer: a tool typed in lowercase is still the tool (item 2)", () => {
  it.each([
    ["We use Redtail. what's jump's pricing?", ["jump"]],
    ["Can jump update Redtail without my approval?", ["jump", "redtail"]],
    ["Is Zocks more secure than vanilla?", ["vanilla", "zocks"]],
    ["Is jump the best for Redtail client data privacy?", ["jump", "redtail"]],
    ["What does CAIS cost, and does buffer charge a fee?", ["buffer", "cais"]],
    // The ordinary word.
    ["Will CAIS pave the way into alternatives, and what does it cost?", ["cais"]],
    ["Do Redtail's features warrant the price?", ["redtail"]],
    ["What does Redtail cost, and is it worth the jump?", ["redtail"]],
    ["Can we jump into Redtail for free?", ["redtail"]],
  ])("answers '%s' for the right tools", async (question, slugs) => {
    expect(await idsOf(question, "tool")).toEqual(slugs);
  });
});

describe("answer: one list of everyday words (item 10)", () => {
  it.each(["Is there a cheap vanilla CRM?", "Any plain vanilla notetakers with a free plan?", "is there a vanilla notetaker for free?"])("reads no tool into '%s'", async (question) => {
    const result = await answer(question, { generate: neverCalled });

    expect(result.recordIds.filter((id) => id.startsWith("tool:vanilla"))).toEqual([]);
    expect(result.text).not.toContain("Vanilla");
  });

  it("says how it read every one of them", async () => {
    expect((await answer("what does vanilla cost?")).lead).toMatch(/^Reading "vanilla" as Vanilla, /);
  });
});
