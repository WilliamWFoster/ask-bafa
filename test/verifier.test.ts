import { describe, expect, it } from "vitest";
import { answer, type Generate } from "../src/answer";

const SITE = "https://bestaiforadvisors.com";
const QUESTION = "We use Wealthbox and GRworks and assign post-meeting tasks by hand. Can either do it for us?";

/** A fake model that returns this reply in the REPLY_SCHEMA shape. */
const replying =
  (answerText: string, recordIds: string[]): Generate =>
  async () => ({ text: JSON.stringify({ answer: answerText, recordIds, notFound: false }), inputTokens: 900, outputTokens: 30 });

// The verifier (G3) blocks a tool name, price or record ID that is not in a cited record and
// falls back to links. Neither the GRworks nor the Wealthbox record in the 2026-12-14 snapshot
// mentions Orion, so this planted capability must never reach the user.
describe("answer: verifier", () => {
  it("blocks a tool name that no cited record mentions (planted: GRworks auto-assigns tasks in Orion)", async () => {
    const result = await answer(QUESTION, {
      generate: replying("GRworks auto-assigns tasks in Orion.", ["tool:greminders", "tool:wealthbox"]),
    });

    expect(result.text).not.toContain("Orion");
    expect(result.text).toMatch(/could not check/i);
    expect(result.citations.map((c) => c.url)).toEqual([`${SITE}/tools/wealthbox/`, `${SITE}/tools/greminders/`, `${SITE}/talk/`]);
    expect(result.costUsd).toBeGreaterThan(0);
  });

  // $49 appears only in Wealthbox's pricing record (its AI Notetaker add-on), which is not cited here.
  it("blocks a price that no cited record contains", async () => {
    const result = await answer(QUESTION, {
      generate: replying("GRworks costs $49/user/month.", ["tool:greminders"]),
    });

    expect(result.text).not.toContain("$49");
    expect(result.text).toMatch(/could not check/i);
  });

  // Only Wealthbox's and GRworks' records were sent, so "pricing:orion" is invented.
  it("blocks a record ID the model was not given", async () => {
    const result = await answer(QUESTION, {
      generate: replying("GRworks automates client review scheduling.", ["tool:greminders", "pricing:orion"]),
    });

    expect(result.text).toMatch(/could not check/i);
  });

  // The question-side phrase rule must not hide a tool from the verifier (William, Dec 14, 2026).
  it.each([
    ["Vanilla is fine; Trust & Will costs less."],
    ["Vanilla is fine; trust and will is cheaper."],
  ])("blocks Trust & Will when only Vanilla is cited: %s", async (reply) => {
    const result = await answer("Is Vanilla good for estate plans?", { generate: replying(reply, ["tool:vanilla"]) });

    expect(result.text).toMatch(/could not check/i);
  });

  // Every answer cites a record by ID (hard rule), unless the model says the records don't cover it.
  it("blocks an answer that cites no record", async () => {
    const result = await answer(QUESTION, { generate: replying("Yes, it does that automatically.", []) });

    expect(result.text).toMatch(/could not check/i);
  });

  it("lets a not-found answer through with no record cited", async () => {
    const notFound: Generate = async () => ({
      text: JSON.stringify({ answer: "Not found in BAFA's records.", recordIds: [], notFound: true }),
      inputTokens: 900,
      outputTokens: 10,
    });

    const result = await answer(QUESTION, { generate: notFound });

    expect(result.text).toBe("Not found in BAFA's records.");
  });

  it("accepts a record ID the model repeats, and cites it once", async () => {
    const result = await answer(QUESTION, {
      generate: replying("GRworks automates client review scheduling.", ["tool:greminders", "tool:greminders"]),
    });

    expect(result.text).toBe("GRworks automates client review scheduling.");
    expect(result.citations.map((c) => c.url)).toEqual([`${SITE}/tools/greminders/`]);
  });
});
