import { describe, expect, it } from "vitest";
import { daysOld } from "../src/freshness";
import { SNAPSHOT } from "../snapshot/meta";

// L13 (William, Dec 16, 2026): refresh the snapshot before every deploy; a test fails if the
// snapshot is more than 7 days older than the deploy. It runs inside `npm run check`, so a stale
// snapshot fails the check on any day, deploy or not (William, Dec 16, 2026).
describe("snapshot age", () => {
  it("counts whole calendar days between two dates", () => {
    expect(daysOld("2026-12-09", new Date(2026, 11, 16, 23, 30))).toBe(7);
    expect(daysOld("2026-11-30", new Date(2026, 11, 1, 0, 5))).toBe(1);
  });

  it("is at most 7 days old today (run `npm run snapshot` to refresh)", () => {
    expect(daysOld(SNAPSHOT.date, new Date())).toBeLessThanOrEqual(7);
  });
});
