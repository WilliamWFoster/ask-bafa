import { describe, expect, it } from "vitest";
import { answer } from "../src/answer";

// A1 (William, Dec 15, 2026): every answer has four parts, added one field at a time (seam 2).
// Part 1 sentences are Claude's drafts until William writes his own (handoff 2026-12-16 16:22).
describe("answer: part 1, the straight answer (A1)", () => {
  it("opens a published-price answer with the 'yes' template", async () => {
    const result = await answer("What does Zocks cost?");

    expect(result.lead).toBe("Yes, Zocks publishes its prices. Here they are as BAFA last checked them.");
  });

  it("opens an unpublished-price answer with the 'not published' template", async () => {
    const result = await answer("How much is Addepar?");

    expect(result.lead).toBe("Addepar doesn't publish its prices, so you'll need to ask Addepar for a quote.");
  });
});

// A1 part 2 and L13: the vendor's words quoted, each with its record and its own check date.
// Expected values come from Zocks's pricing record as BAFA copied it (checked November 26, 2026).
describe("answer: part 2, the proof (A1, L13)", () => {
  it("quotes each published plan with its record, check date and source", async () => {
    const result = await answer("What does Zocks cost?");

    expect(result.proof).toHaveLength(4);
    expect(result.proof[0]).toEqual({
      quote: "Essentials: $67/user/month billed annually or $80 monthly",
      recordId: "pricing:zocks",
      checked: "November 26, 2026",
      url: "https://www.zocks.io/pricing",
    });
  });

  // WealthFeed's record reads its WebLeads plan from its own page (wealthfeed.com/webleads/).
  it("links a plan read from its own page to that page", async () => {
    const result = await answer("What does WealthFeed cost?");

    expect(result.proof).toContainEqual(expect.objectContaining({
      quote: "WebLeads Website Concierge: From $365/year plus $1 per chat",
      url: "https://www.wealthfeed.com/webleads/",
    }));
  });

  it("quotes nothing when the vendor publishes no price", async () => {
    expect((await answer("How much is Addepar?")).proof).toEqual([]);
  });
});
