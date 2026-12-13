import { describe, expect, it } from "vitest";
import { answer } from "../src/answer";

// Expected values come from Zocks's pricing page as BAFA recorded it
// (zocks.io/pricing, checked November 26, 2026), not from the code under test.
describe("answer: fact question on the code path", () => {
  it("answers 'What does Zocks cost?' with Zocks's published plans, dated and cited", async () => {
    const result = await answer("What does Zocks cost?");

    expect(result.path).toBe("A");
    expect(result.text).toContain("Zocks");
    for (const price of ["$67/user/month", "$80", "$117/user/month", "$184/user/month", "$25/month"]) {
      expect(result.text).toContain(price);
    }
    expect(result.text).toContain("November 26, 2026");
    expect(result.citations).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ url: "https://bestaiforadvisors.com/tools/zocks/" }),
        expect.objectContaining({ url: "https://www.zocks.io/pricing" }),
      ]),
    );
    expect(result.costUsd).toBe(0);
    expect(result.latencyMs).toBeGreaterThanOrEqual(0);
  });
});
