import { describe, expect, it } from "vitest";
import { answer } from "../src/answer";
import { tools } from "../snapshot/data/tools";
import { extraFor } from "../snapshot/data/pricing";
import { consolidationRedirects } from "../snapshot/data/consolidation";

// L1 (William, Dec 15, 2026): BAFA links follow the site's consolidation map, so no citation
// goes through a 301. Site PR #70 merged Vise's /tools/ page into /reviews/vise/.
describe("answer: BAFA links point at the page the site keeps", () => {
  it("links Vise to its reviews page, not the redirected tools page", async () => {
    const a = await answer("What does Vise cost?");
    expect(a.citations[0].url).toBe("https://bestaiforadvisors.com/reviews/vise/");
  });

  it("never links a page the site redirects, for any tool with a pricing record", async () => {
    const redirected = new Set(consolidationRedirects().map((r) => `https://bestaiforadvisors.com${r.source}`));
    const priced = tools.filter((t) => extraFor(t.slug));
    const urls = (await Promise.all(priced.map((t) => answer(`What does ${t.name} cost?`)))).flatMap((a) => a.citations.map((c) => c.url));
    expect(urls.length).toBeGreaterThan(priced.length);
    expect(urls.filter((u) => redirected.has(u))).toEqual([]);
  });
});
