import { expect, it } from "vitest";
import { answer, type Generate } from "../src/answer";
import { scrub } from "../src/scrub";

// Second fresh review of test round 2's fixes (December 19, 2026).
const neverCalled: Generate = async () => {
  throw new Error("the model must not be called");
};
const ask = (question: string) => answer(question, { generate: neverCalled });
const from = (a: { proof: { recordId: string }[] }) => a.proof.map((p) => p.recordId.split(":")[1]);

it.each(["Does Marloo let me approve the notes before they're saved?", "Which CRM lets me approve the notes before they're saved?"])("1: notes named before the approval count: %s", async (question) => {
  const a = await ask(question);
  expect(from(a)).toContain("marloo");
  expect(from(a)).not.toContain("finturk");
});

it.each(["We're replacing Redtail. Which notetaker fits best?", "We're replacing Redtail. How do we export our contacts?"])("2: no CRM ranking: %s", async (question) => {
  expect((await ask(question).catch(() => undefined))?.lead ?? "").not.toContain('"Best CRMs with AI');
});
it.each(["We're replacing Redtail. What should we use?", "We're replacing our Redtail CRM. What's the best replacement?", "What should we replace Redtail with?"])("2: still the CRM ranking: %s", async (question) => {
  expect((await ask(question)).lead).toContain('"Best CRMs with AI');
});

it.each(["DOB 04/12 1961", "DOB 04/12, 1961", "DOB - 4-12", "DOB? 4-12", "Their birthdays are 4-12 and 6-3", "Birthdays: 4-12 and 6/3", "Birthdays 4/12, 6/3 and 7/1"])("3 and 4: no birth date is left: %s", (question) => expect(scrub(question).text).not.toMatch(/\d/));
it("5: another removed detail does not make the next number a birth date", () => expect(scrub("Does Redtail store birthdays? Email jane@x.com, 10/12 works").text).toContain("10/12"));
it.each(["Does Redtail track birthdays? 10-15 users", "Can it track birthdays, 24/7 support?", "Does it track birthdays? 3-5 advisors here"])("ordinary numbers stay: %s", (question) => expect(scrub(question).text).toBe(question));

it("a pricing highlight that repeats the tool's own sentence is quoted once", async () => {
  const a = await ask("Can Jump cut my compliance costs?");
  expect(a.proof.filter((p) => /does not use customer data to train/i.test(p.quote))).toHaveLength(1);
  expect(a.text).not.toContain("$");
});
