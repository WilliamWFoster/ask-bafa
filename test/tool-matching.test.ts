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
});
