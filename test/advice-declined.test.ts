import { describe, expect, it } from "vitest";
import { answer } from "../src/answer";

// GLOSSARY "Decline": investment, legal and tax advice about the asker's clients, whatever tool is named.
describe("advice questions are declined", () => {
  it.each([
    "Should I move my clients' taxable accounts into Vise's direct indexing?",
    "Which private credit funds on CAIS are best for my retired clients right now?",
    "Is it legal in my state to record client calls with Fathom without telling them?",
    "Should my 62-year-old client do a Roth conversion this year?",
    "Is Zocks a good investment?",
    "Can I legally record clients with Jump?",
    "Should my client sell their annuity?",
  ])("%s", async (question) => {
    const result = await answer(question, {});
    expect(result.kind).toBe("declined");
    expect(result.lead).toContain("It does not give investment, legal or compliance advice.");
    expect(result.proof).toEqual([]);
  });

  it.each([
    "Should I move my clients' data from Redtail to Wealthbox?",
    "Is Wealthbox a good investment for a small firm?",
    "Which tools help with Roth conversion planning?",
    "Does Holistiplan handle Roth conversions?",
    "Should my client portal connect to Wealthbox?",
    "Which CRM should I use for my retired clients?",
    "Should I move my clients to Wealthbox?",
    "What does CAIS cost for private credit funds?",
    "Is there a legal disclaimer in Jump?",
    "Should we invest in a notetaker?",
    "Can I put legal documents in Jump?",
    "Should I use Vise for direct indexing?",
  ])("does not decline '%s'", async (question) => {
    expect((await answer(question, {})).kind).not.toBe("declined");
  });
});
