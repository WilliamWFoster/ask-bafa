import { describe, expect, it } from "vitest";
import { answer } from "../src/answer";

// BAFA's Mili entry (checked November 26, 2026) takes its price from a comparison page,
// getmili.ai/compare/mili-vs-jump, and notes Mili "has no standalone pricing page".
describe("answer: naming the source honestly", () => {
  it("does not call a non-pricing source a pricing page", async () => {
    const result = await answer("What does Mili cost?");

    expect(result.text).toContain("Starts at $60/month");
    expect(result.text).toContain("November 26, 2026");
    expect(result.text).not.toMatch(/pricing page/i);
    expect(result.citations[1]).toEqual({ label: "Mili's website", url: "https://getmili.ai/compare/mili-vs-jump" });
  });
});
