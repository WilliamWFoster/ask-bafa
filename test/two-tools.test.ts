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

  // "Asset-Map" is only found by its multi-word slug read as words (tier 2).
  // Naming another tool by its full name must not drop it.
  it("keeps a multi-word-slug tool when another tool is named too", async () => {
    let sentToModel = "";
    const generate: Generate = async (prompt) => {
      sentToModel = prompt.user;
      return {
        text: JSON.stringify({ answer: "Both are in the directory.", recordIds: ["tool:wealthbox", "tool:asset-map"], notFound: false }),
        inputTokens: 900,
        outputTokens: 20,
      };
    };

    await answer("We use Wealthbox and Asset Map. Do they both have a mobile app?", { generate });

    expect(sentToModel).toContain('"id":"tool:wealthbox"');
    expect(sentToModel).toContain('"id":"tool:asset-map"');
  });

  // "trust and will" is an ordinary estate-planning phrase (William, Dec 14, 2026): it counts
  // as the tool Trust & Will only when no other tool is named.
  it("does not send Trust & Will's records when the phrase sits beside another tool's name", async () => {
    let sentToModel = "";
    const generate: Generate = async (prompt) => {
      sentToModel = prompt.user;
      return {
        text: JSON.stringify({ answer: "Vanilla is estate planning software.", recordIds: ["tool:vanilla"], notFound: false }),
        inputTokens: 700,
        outputTokens: 20,
      };
    };

    await answer("Is Vanilla good for trust and will planning?", { generate });

    expect(sentToModel).toContain('"id":"tool:vanilla"');
    expect(sentToModel).not.toContain('"id":"tool:trust-and-will"');
  });

  // The phrase rule is for the lowercase words only: the full name "Trust & Will" is a tool.
  it("sends Trust & Will's records when it is named in full beside another tool", async () => {
    let sentToModel = "";
    const generate: Generate = async (prompt) => {
      sentToModel = prompt.user;
      return {
        text: JSON.stringify({ answer: "Both are estate planning tools.", recordIds: ["tool:vanilla", "tool:trust-and-will"], notFound: false }),
        inputTokens: 700,
        outputTokens: 20,
      };
    };

    await answer("Compare Vanilla and Trust & Will", { generate });

    expect(sentToModel).toContain('"id":"tool:trust-and-will"');
  });
});
