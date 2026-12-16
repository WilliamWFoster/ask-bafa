import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { answer, type Generate } from "../src/answer";

// Recorded reply from one real call (S1). Until William runs `npm run eval:live`,
// the fixture's status is "placeholder until recorded".
const fixture = JSON.parse(readFileSync(new URL("./fixtures/zocks-best-for.json", import.meta.url), "utf8"));
const recordedGenerate: Generate = async () => fixture.reply;

// Expected values come from the Zocks record (unchanged in the 2026-12-14 snapshot)
// (bestFor: "Firms that want deep CRM integrations"), not from the code under test.
describe("answer: AI path (design C)", () => {
  it("answers 'What is Zocks best for?' from the Zocks record, cited by code, with a cost", async () => {
    const result = await answer("What is Zocks best for?", { generate: recordedGenerate });

    expect(result.path).toBe("C");
    expect(result.text).toContain("CRM integrations");
    expect(result.citations).toEqual(
      expect.arrayContaining([expect.objectContaining({ url: "https://bestaiforadvisors.com/pricing/zocks/" })]),
    );
    expect(result.costUsd).toBeGreaterThan(0);
    expect(Number.isFinite(result.latencyMs)).toBe(true);
  });
});

// S2: a refusal or a reply that doesn't parse falls back to the code path.
// Expected prices come from Zocks's pricing page as BAFA recorded it (checked November 26, 2026).
describe("answer: AI path fallback", () => {
  it("answers on the code path when the model reply is not valid JSON", async () => {
    const garbled: Generate = async () => ({ text: "Sorry, here is some prose instead.", inputTokens: 600, outputTokens: 12 });

    const result = await answer("What does Zocks cost?", { generate: garbled });

    expect(result.path).toBe("A");
    expect(result.text).toContain("Essentials: $67/user/month billed annually or $80 monthly");
    // The failed call was still paid for, so its cost is reported.
    expect(result.costUsd).toBeGreaterThan(0);
  });

  // A rate limit, overload or network error never reaches the user: the code path answers.
  it("answers on the code path when the model call fails", async () => {
    const failing: Generate = async () => {
      throw new Error("529 overloaded");
    };

    const result = await answer("What does Zocks cost?", { generate: failing });

    expect(result.path).toBe("A");
    expect(result.text).toContain("Essentials: $67/user/month billed annually or $80 monthly");
    // No reply means no usage, so nothing is billed.
    expect(result.costUsd).toBe(0);
  });

  it("answers on the code path when an adapter throws before returning a promise", async () => {
    const throwsAtOnce = (() => {
      throw new Error("bad config");
    }) as unknown as Generate;

    const result = await answer("What does Zocks cost?", { generate: throwsAtOnce });

    expect(result.path).toBe("A");
    expect(result.text).toContain("Essentials: $67/user/month billed annually or $80 monthly");
  });
});
