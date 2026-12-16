import { describe, expect, it } from "vitest";
import { answer } from "../src/answer";

// L13 (William, Dec 16, 2026): a price checked more than 90 days ago gets "checked [date]; it may
// have changed". Never refuse because of age. Seam 3: tests pass `today`.
// Zocks's price was checked November 26, 2026 (snapshot pricing.ts); 90 days later is Feb 24, 2027.
describe("answer: age warnings (L13)", () => {
  it("warns that a price checked more than 90 days ago may have changed", async () => {
    const day90 = await answer("What does Zocks cost?", { today: new Date(2027, 1, 24) });
    const day91 = await answer("What does Zocks cost?", { today: new Date(2027, 1, 25) });

    expect(day90.text).not.toContain("may have changed");
    expect(day91.kind).toBe("answer");
    expect(day91.text).toContain("Essentials: $67/user/month");
    expect(day91.text).toContain("checked November 26, 2026; it may have changed");
  });
});
