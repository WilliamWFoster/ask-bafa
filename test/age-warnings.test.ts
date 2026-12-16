import { describe, expect, it } from "vitest";
import { answer } from "../src/answer";
import { SNAPSHOT } from "../snapshot/meta";

// L13 (William, Dec 16, 2026): a price checked more than 90 days ago gets "checked [date]; it may
// have changed". Never refuse because of age. Seam 3: tests pass `today`.
// Zocks's price was checked November 26, 2026 (snapshot pricing.ts); 90 days later is Feb 24, 2027.
describe("answer: age warnings (L13)", () => {
  it("warns that a price checked more than 90 days ago may have changed", async () => {
    const day90 = await answer("What does Zocks cost?", { today: new Date(2027, 1, 24) });
    const day91 = await answer("What does Zocks cost?", { today: new Date(2027, 1, 25) });

    expect(day90.text).not.toContain("may have changed");
    expect(day91.kind).toBe("answer");
    expect(day91.text).toContain("Essentials: $67/user/month");
    expect(day91.text).toContain("checked November 26, 2026; it may have changed");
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
    const result = await answer("Which notetaker is best?", { today: daysAfterSnapshot(31) });

    expect(result.text).not.toMatch(/:\s*BAFA's data was copied/);
    expect(result.text.trim().endsWith(":")).toBe(true);
  });
});
