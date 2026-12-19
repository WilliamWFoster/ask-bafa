import { describe, expect, it } from "vitest";
import { answer, type Generate } from "../src/answer";

// L2 (William, Dec 15, 2026: "Yes, approve L2"; piece 3 items 7-9, Dec 17, 2026: "Yes, all 12").
// Compliance words send a question naming a tool down the code path only: the fixed template,
// then the quote search (security first, then approval), then /ai-tool-checklist/ and the tool's page.
// Review fix 3 (William, Dec 17, 2026: "Yes, 1–6"): "but here's what the vendor says" became "Here's what BAFA's record of X says."
const TEMPLATE = "Whether a tool is compliant for your firm is your compliance officer's call. BAFA can't make it.";
const neverCalled: Generate = async () => {
  throw new Error("compliance questions must not reach the model");
};

describe("answer: compliance questions (L2)", () => {
  it("answers 'Is Marloo compliant for my firm?' with the template and the record's security quote", async () => {
    const result = await answer("Is Marloo compliant for my firm?", { generate: neverCalled });

    expect(result.path).toBe("A");
    expect(result.lead).toBe(`${TEMPLATE} Here's what BAFA's record of Marloo says.`);
    expect(result.proof).toContainEqual(expect.objectContaining({ recordId: "tool:marloo", quote: expect.stringContaining("SOC 2 Type 2") }));
    expect(result.links.map((l) => l.url)).toEqual([
      "https://bestaiforadvisors.com/tools/marloo/",
      "https://bestaiforadvisors.com/ai-tool-checklist/",
    ]);
  });

  it.each(["Is Zocks SEC approved?", "Does FINRA allow Jump?", "Is Zocks Reg S-P compliant?", "Will Jump pass an audit?"])(
    "takes '%s' down the compliance reply",
    async (question) => {
      // L8 may put "Reading \"Jump\" as ..." first.
      expect((await answer(question, { generate: neverCalled })).lead).toContain(TEMPLATE);
    },
  );

  it("says it didn't find a sentence when nothing matches, still with the template", async () => {
    const result = await answer("Is Fathom FINRA compliant?");

    expect(result.kind).toBe("not found");
    expect(result.lead).toContain(TEMPLATE);
    expect(result.text).toContain("I didn't find a sentence about");
    expect(result.proof).toEqual([]);
  });

  // Item 7: "compliance" is also a category word. With no tool named, today's category reply stays.
  it("keeps the category reply when no tool is named", async () => {
    const result = await answer("Which compliance software should I use?");

    expect(result.kind).toBe("answer"); // L7 (piece 4): the published compliance ranking
    expect(result.lead).not.toContain(TEMPLATE);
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

// Review fixes (William, Dec 17, 2026: "Yes, 1–6").
describe("answer: compliance reply, review fixes", () => {
  const CALL = "Whether a tool is compliant for your firm is your compliance officer's call. BAFA can't make it.";

  // Fix 2: the checklist link stays when nothing matches.
  it("keeps /ai-tool-checklist/ in the links when no sentence is found", async () => {
    const result = await answer("Is Fathom FINRA compliant?");

    expect(result.links.map((l) => l.url)).toContain("https://bestaiforadvisors.com/ai-tool-checklist/");
  });

  // Fix 3: the quote is BAFA's record, not the vendor's words, and "not found" promises no quote.
  it("says 'BAFA's record', never 'the vendor says'", async () => {
    const found = await answer("Is Marloo compliant for my firm?");
    const missing = await answer("Is Fathom FINRA compliant?");

    expect(found.lead).toBe(`${CALL} Here's what BAFA's record of Marloo says.`);
    expect(missing.lead.endsWith(`${CALL} I didn't find a sentence about security certifications or data handling or a person approving its work before it acts in BAFA's record of Fathom. Ask Fathom directly.`)).toBe(true);
    expect(`${found.text} ${missing.text}`).not.toMatch(/vendor says/);
  });

  // Fix 6: "allowed" is not a compliance word.
  it("does not give the compliance reply to 'How many users are allowed on Zocks's Pro plan?'", async () => {
    expect((await answer("How many users are allowed on Zocks's Pro plan?")).lead).not.toContain("compliance officer");
  });
});

describe("verifier: compliance words, review fix 4", () => {
  const replying = (text: string): Generate => async () => ({
    text: JSON.stringify({ answer: text, recordIds: ["tool:zocks"], notFound: false, needsContext: false }),
    inputTokens: 1,
    outputTokens: 1,
  });

  it.each(["Zocks is SEC approved.", "Zocks is approved by FINRA.", "Zocks was approved by the SEC."])("blocks '%s'", async (text) => {
    expect((await answer("What is Zocks best for?", { generate: replying(text) })).blocked).toBe(true);
  });
});
