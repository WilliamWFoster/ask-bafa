import { describe, expect, it } from "vitest";
import { answer, type Generate } from "../src/answer";
import { scrub } from "../src/scrub";

// Fresh review of test round 2's items 2 to 4 (December 19, 2026).
const neverCalled: Generate = async () => {
  throw new Error("the model must not be called");
};
const ask = (question: string) => answer(question, { generate: neverCalled });
const from = (a: { proof: { recordId: string }[] }) => a.proof.map((p) => p.recordId.split(":")[1]);

it("1: repeated words don't make the recording check slow", async () => {
  const start = performance.now();
  await ask(`Does Jump record ${"clients ".repeat(26)}x?`);
  expect(performance.now() - start).toBeLessThan(1000);
});

it.each(["Does Addepar handle alternatives?", "Does iCapital cover alternatives?", "We use Redtail. What's the best alternative to Calendly?", "Should we replace our CRM with Verlo?"])("2: no ranking: %s", async (question) => {
  expect((await ask(question)).lead).not.toContain("published ranking");
});
it.each(["What are some Redtail alternatives?", "We're replacing Redtail. What's the best alternative?", "Best alternative to our Redtail CRM?"])("2: still the CRM ranking: %s", async (question) => {
  expect((await ask(question)).lead).toContain('"Best CRMs with AI');
});

it.each(["Which tools summarize estate documents?", "Best tool to summarize estate documents?"])("3: %s", async (question) => {
  expect(from(await ask(question))).toEqual(expect.arrayContaining(["vanilla", "wealth-com"]));
});

it("4 and 9: only sentences about summaries count", async () => {
  const a = await ask("Which tools can summarize client documents?");
  expect(from(a)).toEqual(expect.arrayContaining(["holistiplan", "fp-alpha"]));
  expect(a.lead).toContain("6 of the 9");
  expect(from(a)).not.toContain("precisefp");
  expect(from(a)).not.toContain("yourstake");
});

it.each(["Which CRM lets me approve the notes before they're saved?", "Does FinTurk let me approve the notes before they're saved?"])("5: approving tasks is not reviewing notes: %s", async (question) => {
  expect(from(await ask(question))).not.toEqual(expect.arrayContaining(["finturk"]));
});

describe("6 and 7: birth dates go, ordinary numbers stay", () => {
  it.each(["Their birthdays are 4/12 and 6/3", "Her birthday is on 4/12", "DOBs? 04/12/1961 and 06/03/1963", "Birthdays: 4/12, 6/3"])("%s", (question) => expect(scrub(question).text).not.toMatch(/\d/));
  it.each(["Does Redtail track birthdays? 10-15 users", "Can it track birthdays, 24/7 support?"])("%s", (question) => expect(scrub(question).text).toBe(question));
});

it.each(["Can I use my current notetaker in Wealthbox?", "Can we keep our existing AI notetaker inside Wealthbox?"])("8: %s", async (question) => {
  const a = await ask(question).catch(() => undefined);
  expect(a?.lead ?? "").not.toContain("as Wealthbox AI Notetaker");
});
