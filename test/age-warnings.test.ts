import { describe, expect, it } from "vitest";
import { answer, type Generate } from "../src/answer";
import { SNAPSHOT } from "../snapshot/meta";
import { asOfIso, asOfLabel } from "../snapshot/data/pricing";

// L13 (William, Dec 16, 2026): a price checked more than 90 days ago gets "checked [date]; it may
// have changed". Never refuse because of age. Seam 3: tests pass `today`. Zocks's check date is
// read from its pricing record, so a snapshot refresh does not break this test.
describe("answer: age warnings (L13)", () => {
  it("warns that a price checked more than 90 days ago may have changed", async () => {
    const [y, m, d] = asOfIso("zocks").split("-").map(Number);
    const day90 = await answer("What does Zocks cost?", { today: new Date(y, m - 1, d + 90) });
    const day91 = await answer("What does Zocks cost?", { today: new Date(y, m - 1, d + 91) });

    expect(day90.text).not.toContain("may have changed");
    expect(day91.kind).toBe("answer");
    expect(day91.text).toContain("$");
    expect(day91.text).toContain(`checked ${asOfLabel("zocks")}; it may have changed`);
  });
});

// L13 on path C (William, Dec 16, 2026: "Yes, in piece 2"): when the model quotes a "$" price
// from a cited pricing record checked more than 90 days ago, code adds the same line.
describe("answer: age warnings on the AI path (L13)", () => {
  const generate: Generate = async () => ({
    text: JSON.stringify({ answer: "Zocks Essentials is $67/user/month billed annually.", recordIds: ["pricing:zocks"], notFound: false }),
    inputTokens: 1,
    outputTokens: 1,
  });

  it("warns that a quoted price checked more than 90 days ago may have changed", async () => {
    const [y, m, d] = asOfIso("zocks").split("-").map(Number);
    const day90 = await answer("Is Zocks right for a small firm?", { generate, today: new Date(y, m - 1, d + 90) });
    const day91 = await answer("Is Zocks right for a small firm?", { generate, today: new Date(y, m - 1, d + 91) });

    expect(day90.path).toBe("C");
    expect(day90.text).not.toContain("may have changed");
    expect(day91.path).toBe("C");
    expect(day91.text).toContain(`checked ${asOfLabel("zocks")}; it may have changed`);
  });
});

// L13: if the snapshot is more than 30 days old, every answer adds the copied-on line.
describe("answer: snapshot older than 30 days (L13)", () => {
  const [y, m, d] = SNAPSHOT.date.split("-").map(Number);
  const daysAfterSnapshot = (n: number) => new Date(y, m - 1, d + n);
  const COPIED = /BAFA's data was copied on [A-Z][a-z]+ \d{1,2}, \d{4}\. Check the vendor's own page before you decide\./;

  it.each([
    ["a price answer", "What does Zocks cost?"],
    ["a not-found reply", "Which notetaker is best?"],
    ["a needs-context reply", "What should I focus on this year?"],
  ])("adds the copied-on line to %s after 30 days, not before", async (_kind, question) => {
    expect((await answer(question, { today: daysAfterSnapshot(30) })).text).not.toMatch(COPIED);
    expect((await answer(question, { today: daysAfterSnapshot(31) })).text).toMatch(COPIED);
  });

  // Review fix 5 (William, Dec 16, 2026): the line never follows a sentence that ends in a colon
  // (the colon introduces the links).
  it("does not put the copied-on line after a colon", async () => {
    const result = await answer("Which CRM should I avoid?", { today: daysAfterSnapshot(31) });

    expect(result.text).not.toMatch(/:\s*BAFA's data was copied/);
    expect(result.text.trim().endsWith(":")).toBe(true);
  });
});

// Review fix 5 (William, Dec 16, 2026): the age lines also go in a warnings field, so a page that
// shows only the four A1 parts still shows them. `text` keeps them too.
describe("answer: age lines in the warnings field (L13)", () => {
  const [y, m, d] = asOfIso("zocks").split("-").map(Number);
  const day91 = new Date(y, m - 1, d + 91);
  const STALE = `Price checked ${asOfLabel("zocks")}; it may have changed.`;

  it("lists the 90-day line on the code path", async () => {
    expect((await answer("What does Zocks cost?", { today: day91 })).warnings).toContain(STALE);
  });

  it("lists the 90-day line on the AI path", async () => {
    const generate: Generate = async () => ({
      text: JSON.stringify({ answer: "Zocks Essentials is $67/user/month billed annually.", recordIds: ["pricing:zocks"], notFound: false }),
      inputTokens: 1,
      outputTokens: 1,
    });

    expect((await answer("Is Zocks right for a small firm?", { generate, today: day91 })).warnings).toContain(STALE);
  });

  it("lists the copied-on line, and nothing when the data is fresh", async () => {
    const [sy, sm, sd] = SNAPSHOT.date.split("-").map(Number);

    expect((await answer("Which notetaker is best?", { today: new Date(sy, sm - 1, sd + 31) })).warnings).toEqual([
      expect.stringMatching(/^BAFA's data was copied on /),
    ]);
    expect((await answer("Which notetaker is best?", { today: new Date(sy, sm - 1, sd) })).warnings).toEqual([]);
  });
});
