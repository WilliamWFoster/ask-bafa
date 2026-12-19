import { describe, expect, it } from "vitest";
import { answer } from "../src/answer";

// "We use Zocks. Is there a free trial?" names no other tool, so it is about Zocks; with a name in it, it is not.
describe("a question with no name after 'We use X'", () => {
  it.each(["We use Zocks. Is there a free trial?", "We use Zocks. Any free plan?"])("%s", async (question) => {
    const a = await answer(question, {});
    expect(a.recordIds).toContain("pricing:zocks");
    expect(a.lead).not.toContain("I can only check tools");
  });
  it.each(["We use Zocks. Is there a free trial of Fireflies?", "We use Zocks. is there a free plan for fireflies?", "We use Zocks. Any Fireflies discount?"])("%s", async (question) => {
    expect((await answer(question, {})).recordIds).not.toContain("pricing:zocks");
  });
});
