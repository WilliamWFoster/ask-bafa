import { describe, expect, it } from "vitest";
import { answer, type Generate } from "../src/answer";

// Piece 3, L18/L19 (William, Dec 17, 2026: "Yes, all 12", items 3-6): Tier 1 questions (#6 security,
// #4 human approval) are answered by code alone, quoting BAFA's record sentence by sentence. The
// quote is BAFA's sentence, labeled as BAFA's record, and Ask BAFA never says "yes" in its own words.
// Expected sentences are copied from the 2026-12-17 snapshot (site c8b6117), not from the code.
const neverCalled: Generate = async () => {
  throw new Error("Tier 1 questions must not reach the model");
};

describe("answer: quote search for security (L18 #6)", () => {
  it("quotes the record's security sentence for 'Is Marloo SOC 2 certified?', on the code path", async () => {
    const result = await answer("Is Marloo SOC 2 certified?", { generate: neverCalled });

    expect(result.kind).toBe("answer");
    expect(result.path).toBe("A");
    expect(result.costUsd).toBe(0);
    expect(result.proof).toContainEqual(expect.objectContaining({ recordId: "tool:marloo", quote: expect.stringContaining("SOC 2 Type 2") }));
    expect(result.text).toContain("From BAFA's record of Marloo");
    expect(result.lead).not.toMatch(/\byes\b|\bcertified\b/i);
    expect(result.citations[0].url).toBe("https://bestaiforadvisors.com/tools/marloo/");
  });

  // Review 2 fix 3: the word search can miss a sentence, so the reply speaks for the search, not the record.
  it("says it didn't find a sentence, never 'no', when no sentence matches", async () => {
    const result = await answer("Is Fathom SOC 2 certified?");

    expect(result.kind).toBe("not found");
    expect(result.text).toContain("I didn't find a sentence about security certifications or data handling in BAFA's record of Fathom.");
    expect(result.text).not.toMatch(/\bno\b|\bnot certified\b/i);
    expect(result.proof).toEqual([]);
  });
});

describe("answer: quote search for human approval (L18 #4)", () => {
  it("quotes FinTurk's approval sentence", async () => {
    const result = await answer("Does FinTurk require my approval before it changes anything?");

    expect(result.proof).toContainEqual(expect.objectContaining({
      quote: "Its assistant, Finn, can draft tasks, automations and changes that take effect only after you approve them.",
      recordId: "tool:finturk",
    }));
  });

  // A pricing highlight is its own quote, with that record's check date and source.
  it("quotes a pricing highlight as one item, with its record's date and source", async () => {
    const result = await answer("Does Fynancial need human approval?");

    expect(result.proof).toContainEqual(expect.objectContaining({
      quote: expect.stringContaining("with human approval"),
      recordId: "pricing:fynancial",
      checked: "December 7, 2026",
      url: "https://fynancial.com/",
    }));
  });

  // Item 6: phrases that use "approv*" but say nothing about the tool waiting for a person.
  it.each([
    ["ChatGPT", "which plan their firm approves"],
    ["Microsoft 365 Copilot", "simplify approval"],
  ])("does not quote %s's '%s'", async (name, phrase) => {
    const result = await answer(`Does ${name} require approval before it acts?`);

    expect(result.text).not.toContain(phrase);
  });
});

// Review fixes (William, Dec 17, 2026: "Yes, 1–6").
describe("answer: quote search, review fixes", () => {
  // Fix 1: tool records were checked on site.lastVerified (snapshot/data/tools.ts header), not the copy date.
  it("dates a tool-record quote by when BAFA checked the record", async () => {
    const result = await answer("Is Marloo SOC 2 certified?");

    expect(result.proof).toContainEqual(expect.objectContaining({ recordId: "tool:marloo", checked: "October 21, 2026" }));
    expect(result.text).toContain("checked October 21, 2026");
    expect(result.text).not.toContain("December 17, 2026");
  });

  // Fix 6: the rest of the excluded "approv*" phrases, each the only approval match in its record.
  it.each([
    ["Orion Risk Intelligence", "broker-dealer approval"],
    ["Luthor", "approved knowledge base"],
    ["Bento Engine", "approved once"],
  ])("does not quote %s's '%s'", async (name, phrase) => {
    expect((await answer(`Does ${name} require approval before it acts?`)).text).not.toContain(phrase);
  });

  // Fix 6: ordinary words that are not Tier 1 questions.
  it.each([
    ["Is there training on Zocks?", "security"],
    ["Does Zocks send confirmation emails?", "approving"],
    ["Is Zocks a secure bet for growth?", "security"],
  ])("does not send '%s' to the quote search", async (question, about) => {
    expect((await answer(question)).lead).not.toContain(about);
  });
});
