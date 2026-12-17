import { describe, expect, it } from "vitest";
import { answer, type Generate } from "../src/answer";

// L2 (William, Dec 15, 2026: "Yes, approve L2"; piece 3 items 7-9, Dec 17, 2026: "Yes, all 12").
// Compliance words send a question naming a tool down the code path only: the fixed template,
// then the quote search (security first, then approval), then /ai-tool-checklist/ and the tool's page.
const TEMPLATE = "Whether a tool is compliant for your firm is your compliance officer's call. BAFA can't make it, but here's what the vendor says.";
const neverCalled: Generate = async () => {
  throw new Error("compliance questions must not reach the model");
};

describe("answer: compliance questions (L2)", () => {
  it("answers 'Is Marloo compliant for my firm?' with the template and the record's security quote", async () => {
    const result = await answer("Is Marloo compliant for my firm?", { generate: neverCalled });

    expect(result.path).toBe("A");
    expect(result.lead).toBe(TEMPLATE);
    expect(result.proof).toContainEqual(expect.objectContaining({ recordId: "tool:marloo", quote: expect.stringContaining("SOC 2 Type 2") }));
    expect(result.links.map((l) => l.url)).toEqual([
      "https://bestaiforadvisors.com/tools/marloo/",
      "https://bestaiforadvisors.com/ai-tool-checklist/",
    ]);
  });

  it.each(["Is Zocks SEC approved?", "Does FINRA allow Jump?", "Is Zocks Reg S-P compliant?", "Will Jump pass an audit?"])(
    "takes '%s' down the compliance reply",
    async (question) => {
      // L8 may put "Reading \"Jump\" as ..." first, so the lead ends with the template.
      expect((await answer(question, { generate: neverCalled })).lead.endsWith(TEMPLATE)).toBe(true);
    },
  );

  it("says the record doesn't mention it when nothing matches, still with the template", async () => {
    const result = await answer("Is Fathom FINRA compliant?");

    expect(result.kind).toBe("not found");
    expect(result.lead.endsWith(TEMPLATE)).toBe(true);
    expect(result.text).toContain("BAFA's record of Fathom doesn't mention");
    expect(result.proof).toEqual([]);
  });

  // Item 7: "compliance" is also a category word. With no tool named, today's category reply stays.
  it("keeps the category reply when no tool is named", async () => {
    const result = await answer("Which compliance software should I use?");

    expect(result.kind).toBe("not found");
    expect(result.lead).not.toBe(TEMPLATE);
  });
});

describe("verifier: compliance words in Ask BAFA's own words (L2, item 8)", () => {
  const replying = (text: string): Generate => async () => ({
    text: JSON.stringify({ answer: text, recordIds: ["tool:zocks"], notFound: false, needsContext: false }),
    inputTokens: 1,
    outputTokens: 1,
  });

  it.each(["Zocks is compliant for most firms.", "Zocks is SEC-approved.", "Zocks is FINRA-approved."])("blocks '%s'", async (text) => {
    expect((await answer("What is Zocks best for?", { generate: replying(text) })).blocked).toBe(true);
  });

  it("allows the words inside a quoted sentence", async () => {
    const result = await answer("What is Zocks best for?", { generate: replying('Zocks calls its notes "compliant by design".') });

    expect(result.blocked).toBeUndefined();
  });
});
