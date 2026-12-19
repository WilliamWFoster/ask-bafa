import { describe, expect, it } from "vitest";
import { answer, type Generate } from "../src/answer";

// Q4: the log stores the records each reply used, never the ones only sent to the model.
// A link to a tool's page is written from its tool record, so it counts as used.
describe("answer: recordIds", () => {
  const replying = (reply: object): Generate => async () => ({ text: JSON.stringify(reply), inputTokens: 1, outputTokens: 1 });
  const TWO = "Do Zocks and Redtail both have a mobile app?";

  it.each([
    ["a price answer", "What does Zocks cost?", ["tool:zocks", "pricing:zocks"]],
    ["a two-tool price answer", "What do Zocks and Jump cost?", ["tool:zocks", "pricing:zocks", "tool:jump", "pricing:jump"]],
    ["a price and security answer", "What does Zocks cost and is it SOC 2?", ["tool:zocks", "pricing:zocks"]],
    ["a not-found-yet reply", TWO, ["tool:redtail", "tool:zocks"]],
    ["a needs-context reply", "What should I focus on this year?", []],
    ["a category question", "Which notetaker is best?", ["roundup:meeting-notetakers", "tool:jump", "tool:zocks", "tool:wealthbox-ai-notetaker"]],
    ["a declined question", "Which stock should I buy?", []],
  ])("lists them for %s", async (_name, question, ids) => {
    expect((await answer(question)).recordIds.sort()).toEqual([...ids].sort());
  });

  it("lists the tool record and each quoted record for a security answer", async () => {
    const result = await answer("Is Zocks SOC 2 certified?");

    expect(result.recordIds).toContain("tool:zocks");
    for (const p of result.proof) expect(result.recordIds).toContain(p.recordId);
  });

  it("lists only what the model cited, once, not everything it was sent", async () => {
    const generate = replying({ answer: "Zocks writes meeting notes.", recordIds: ["tool:zocks", "tool:zocks"], notFound: false });

    expect((await answer(TWO, { generate })).recordIds).toEqual(["tool:zocks"]);
  });

  it("drops the records a blocked answer cited, keeping the pages it links", async () => {
    const generate = replying({ answer: "Zocks costs $1.", recordIds: ["pricing:zocks"], notFound: false });
    const result = await answer(TWO, { generate });

    expect(result.blocked).toBe(true);
    expect(result.recordIds.sort()).toEqual(["tool:redtail", "tool:zocks"]);
  });

  it("lists the linked tools when the model is off, and none when the model asks for context", async () => {
    expect((await answer(TWO, { aiOff: true })).recordIds.sort()).toEqual(["tool:redtail", "tool:zocks"]);
    const generate = replying({ answer: "Zocks.", recordIds: ["tool:zocks"], notFound: false, needsContext: true });
    expect((await answer(TWO, { generate })).recordIds).toEqual([]);
  });
});
