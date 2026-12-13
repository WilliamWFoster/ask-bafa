import { describe, expect, it } from "vitest";
import { answer } from "../src/answer";

const SITE = "https://bestaiforadvisors.com";

// Regression cases from the Dec 13, 2026 review. Expected prices come from each vendor's
// pricing page as BAFA recorded it (Holistiplan checked Nov 17, 2026; Orion Risk
// Intelligence checked Nov 17, 2026).
describe("answer: which tool a question is about", () => {
  it("does not match a tool name hidden inside another word ('advisers' contains 'vise')", async () => {
    const result = await answer("What does Holistiplan cost for advisers?");

    expect(result.text).toContain("Holistiplan");
    expect(result.text).toContain("$749/year");
    expect(result.text).not.toContain("Vise");
    expect(result.citations[0].url).toBe(`${SITE}/tools/holistiplan/`);
  });

  it("prefers the longest tool name ('Orion Risk Intelligence' over 'Orion')", async () => {
    const result = await answer("What does Orion Risk Intelligence cost?");

    expect(result.text).toContain("$275/user/month");
    expect(result.citations[0].url).toBe(`${SITE}/tools/orion-risk-intelligence/`);
  });

  // tools.ts names these "Redtail CRM" and "Advisor360°"; advisors usually write the short form.
  it.each([
    ["What does Redtail cost?", "redtail"],
    ["What does Advisor360 cost?", "advisor360"],
  ])("recognizes the short name in %s", async (question, slug) => {
    const result = await answer(question);

    expect(result.citations[0].url).toBe(`${SITE}/tools/${slug}/`);
  });

  // Trust & Will's slug reads as "trust and will", an ordinary estate-planning phrase.
  // A tool's full name in the question must win over a slug read as words.
  it("prefers a full tool name over a slug that is a common phrase", async () => {
    const result = await answer("What does Vanilla cost to draft a trust and will?");

    expect(result.citations[0].url).toBe(`${SITE}/tools/vanilla/`);
  });

  // "Jump" is a full tool name and an ordinary word; "Redtail" is only a one-word slug.
  // The tool the question asks about must win over a common word later in the sentence.
  it("does not let a common-word tool name outrank a one-word short name", async () => {
    const result = await answer("What does Redtail cost? Is it worth the jump?");

    expect(result.citations[0].url).toBe(`${SITE}/tools/redtail/`);
  });

  // tools.ts names it "Asset-Map" (slug asset-map); advisors write "Asset Map".
  // Only the multi-word slug fallback (tier 2) can find it.
  it("falls back to a multi-word slug when no name or one-word slug matches", async () => {
    const result = await answer("What does Asset Map cost?");

    expect(result.citations[0].url).toBe(`${SITE}/tools/asset-map/`);
  });
});
