import { describe, expect, it } from "vitest";
import { answer, type Generate } from "../src/answer";

// Integration-depth case (slice 4, G1). Expected values come from the 2026-12-14 snapshot
// (site 7bf94b5): GRworks' workflow block lists "Workflows launched in Redtail and Wealthbox,
// and follow-up messages based on the meeting outcome" (grworks.com/product/automations).
describe("answer: two tools named, AI path (design C)", () => {
  it("sends both tools' records to the model and cites both tool pages", async () => {
    let sentToModel = "";
    // Fake model: records what it was sent, replies in the REPLY_SCHEMA shape.
    const generate: Generate = async (prompt) => {
      sentToModel = prompt.user;
      return {
        text: JSON.stringify({
          answer: "GRworks says it launches workflows in Wealthbox based on the meeting outcome.",
          recordIds: ["tool:greminders", "tool:wealthbox"],
          notFound: false,
        }),
        inputTokens: 900,
        outputTokens: 40,
      };
    };

    const result = await answer(
      "We use Wealthbox and GRworks and assign post-meeting tasks by hand. Can either do it for us?",
      { generate },
    );

    expect(sentToModel).toContain('"id":"tool:wealthbox"');
    expect(sentToModel).toContain('"id":"tool:greminders"');
    expect(sentToModel).toContain("Workflows launched in Redtail and Wealthbox");
    expect(result.path).toBe("C");
    expect(result.text).not.toMatch(/not found/i);
    expect(result.citations.map((c) => c.url)).toEqual([
      "https://bestaiforadvisors.com/tools/greminders/",
      "https://bestaiforadvisors.com/tools/wealthbox/",
    ]);
  });
});
