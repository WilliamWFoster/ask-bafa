import { describe, expect, it } from "vitest";
import { answer } from "../src/answer";

// Expected values come from Zocks's pricing page as BAFA recorded it
// (zocks.io/pricing, checked November 26, 2026), not from the code under test.
describe("answer: fact question on the code path", () => {
  it("answers 'What does Zocks cost?' with Zocks's published plans, dated and cited", async () => {
    const result = await answer("What does Zocks cost?");

    expect(result.path).toBe("A");
    expect(result.text).toContain("Zocks");
    for (const planAndPrice of [
      "Essentials: $67/user/month billed annually or $80 monthly",
      "Professional: $117/user/month billed annually or $140 monthly",
      "Ultimate: $184/user/month billed annually or $220 monthly",
      "Admin assistant seat: $25/month",
    ]) {
      expect(result.text).toContain(planAndPrice);
    }
    expect(result.text).toContain("November 26, 2026");
    expect(result.citations).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ url: "https://bestaiforadvisors.com/pricing/zocks/" }),
        expect.objectContaining({ url: "https://www.zocks.io/pricing" }),
      ]),
    );
    expect(result.costUsd).toBe(0);
    expect(Number.isFinite(result.latencyMs)).toBe(true);
  });
});
