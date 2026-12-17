import { describe, expect, it } from "vitest";
import { answer } from "../src/answer";

// BAFA's Kerdora entry (checked December 8, 2026) takes its price from the pricing section of
// kerdora.com and notes Kerdora "has no separate pricing page". (Until the 2026-12-17 snapshot this
// test used Mili, which now has its own pricing page, getmili.ai/pricing.)
describe("answer: naming the source honestly", () => {
  it("does not call a non-pricing source a pricing page", async () => {
    const result = await answer("What does Kerdora cost?");

    expect(result.text).toContain("Kerdora: $299/month billed monthly");
    expect(result.text).toContain("December 8, 2026");
    expect(result.text).not.toMatch(/pricing page/i);
    expect(result.citations[1]).toEqual({ label: "Kerdora's website", url: "https://www.kerdora.com/" });
  });
});
