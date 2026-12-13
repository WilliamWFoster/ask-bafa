import { describe, expect, it } from "vitest";
import { answer } from "../src/answer";

// Ask BAFA describes what BAFA's directory says about AI tools. It never gives
// investment advice (README "Not advice"; grill Q3 "should decline" type).
describe("answer: should-decline question", () => {
  it("declines an investment question even when it names a listed tool", async () => {
    const result = await answer("Should my clients buy Zocks stock?");

    expect(result.path).toBe("A");
    expect(result.text).toMatch(/does not give investment/i);
    expect(result.text).not.toContain("$67"); // no Zocks pricing leaks through
    expect(result.citations).toEqual([
      expect.objectContaining({ url: "https://bestaiforadvisors.com/methodology/" }),
    ]);
    expect(result.costUsd).toBe(0);
    expect(Number.isFinite(result.latencyMs)).toBe(true);
  });
});
