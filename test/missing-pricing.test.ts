import { describe, expect, it, vi } from "vitest";
import { answer, type Generate } from "../src/answer";

// Every tool has a pricing record in the 2026-12-14 snapshot, so this file removes
// Wealthbox's to check that a two-tool question still reaches the model (path C).
vi.mock("../snapshot/data/pricing", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../snapshot/data/pricing")>();
  return { ...actual, extraFor: (slug: string) => (slug === "wealthbox" ? undefined : actual.extraFor(slug)) };
});

describe("answer: a named tool with no pricing record", () => {
  it("still answers on path C with that tool's record and no pricing record for it", async () => {
    let sentToModel = "";
    const generate: Generate = async (prompt) => {
      sentToModel = prompt.user;
      return {
        text: JSON.stringify({ answer: "GRworks says it launches workflows in Wealthbox.", recordIds: ["tool:greminders", "tool:wealthbox"], notFound: false }),
        inputTokens: 900,
        outputTokens: 20,
      };
    };

    const result = await answer("We use Wealthbox and GRworks. Can either assign tasks for us?", { generate });

    expect(result.path).toBe("C");
    expect(sentToModel).toContain('"id":"tool:wealthbox"');
    expect(sentToModel).not.toContain('"id":"pricing:wealthbox"');
    expect(result.citations.map((c) => c.url)).toEqual([
      "https://bestaiforadvisors.com/tools/greminders/",
      "https://bestaiforadvisors.com/tools/wealthbox/",
    ]);
  });
});
