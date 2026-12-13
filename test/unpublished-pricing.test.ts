import { describe, expect, it } from "vitest";
import { answer } from "../src/answer";

// BAFA records Vise as "contact": no fee schedule on its site (vise.com/pricing returned
// not found; entry checked November 11, 2026). Rule: mark missing facts "not found",
// never imply a pricing page that does not exist.
describe("answer: tool with no published pricing", () => {
  it("says the price is not found, with the check date, and does not cite a pricing page", async () => {
    const result = await answer("What does Vise cost?");

    expect(result.path).toBe("A");
    expect(result.text).toMatch(/Vise pricing: not found/);
    expect(result.text).toContain("November 11, 2026");
    expect(result.text).not.toMatch(/pricing page/i);
    expect(result.citations).toEqual([
      expect.objectContaining({ url: "https://bestaiforadvisors.com/tools/vise/" }),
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
});
