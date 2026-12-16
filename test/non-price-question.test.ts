import { describe, expect, it } from "vitest";
import { answer } from "../src/answer";

// Step 0 item 6 (Dec 16, 2026): "Does Zocks integrate with Redtail?" returned Redtail's prices.
// Seam 5 (William, Dec 16, 2026): the code path quotes prices only for price questions; any other
// question naming tools is "not found" with the tools' BAFA pages, until pieces 3 and 4 answer it.
// URLs from the site's consolidation map (snapshot a6e1d1e): Zocks moved to its pricing page,
// Redtail keeps its tool page.
describe("answer: a question that is not about price, code path", () => {
  it("does not quote prices for 'Does Zocks integrate with Redtail?'", async () => {
    const result = await answer("Does Zocks integrate with Redtail?");

    expect(result.kind).toBe("not found");
    expect(result.text).not.toContain("$");
    expect(result.citations.map((c) => c.url).sort()).toEqual([
      "https://bestaiforadvisors.com/pricing/zocks/",
      "https://bestaiforadvisors.com/talk/",
      "https://bestaiforadvisors.com/tools/redtail/",
    ]);
  });
});
