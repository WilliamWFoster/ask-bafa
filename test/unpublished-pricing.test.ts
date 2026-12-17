import { describe, expect, it } from "vitest";
import { answer } from "../src/answer";

// BAFA records Vise as "contact": no fee schedule on its site (vise.com/pricing returned
// not found; entry rechecked December 17, 2026, snapshot 2026-12-17). Rule: mark missing facts "not found",
// never imply a pricing page that does not exist.
describe("answer: tool with no published pricing", () => {
  it("says the price is not found, with the check date, and does not cite a pricing page", async () => {
    const result = await answer("What does Vise cost?");

    expect(result.path).toBe("A");
    expect(result.text).toMatch(/Vise pricing: not found/);
    expect(result.text).toContain("December 17, 2026");
    expect(result.text).not.toMatch(/pricing page/i);
    expect(result.citations).toEqual([
      expect.objectContaining({ url: "https://bestaiforadvisors.com/reviews/vise/" }),
      { label: "Vise's website", url: "https://vise.com/" },
    ]);
    expect(result.costUsd).toBe(0);
  });

  // Vanilla (checked December 7, 2026) lists plan names on justvanilla.com/pricing,
  // but every plan's price is "Contact vendor": no price is published.
  it("says not found when every listed plan is Contact vendor", async () => {
    const result = await answer("What does Vanilla cost?");

    expect(result.text).toMatch(/Vanilla pricing: not found/);
    expect(result.text).toContain("December 7, 2026");
    expect(result.citations[1].url).toBe("https://www.justvanilla.com/pricing");
  });

  // Luminary (checked December 7, 2026): every plan is "Contact vendor".
  // Levitate (rechecked December 14, 2026): plans say "Contact sales" and similar, never a number.
  it.each([
    ["Luminary", "December 7, 2026"],
    ["Levitate", "December 14, 2026"],
  ])("says %s pricing is not found", async (name, checked) => {
    const result = await answer(`What does ${name} cost?`);

    expect(result.text).toMatch(new RegExp(`${name} pricing: not found`));
    expect(result.text).toContain(checked);
  });

  // DeepVest is a "contact" tool but publishes one real price: $0.025/credit (checked November 25, 2026).
  it("still shows a real price when only some plans are quote-based", async () => {
    const result = await answer("What does DeepVest cost?");

    expect(result.text).not.toMatch(/not found/);
    expect(result.text).toContain("$0.025/credit");
  });
});
