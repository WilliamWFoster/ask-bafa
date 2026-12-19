import { describe, expect, it } from "vitest";
import { memoryStore, type LogEntry } from "../src/store";

const entry = (over: Partial<LogEntry>): LogEntry => ({
  id: "a", date: "2026-12-19", question: "What does Zocks cost?", kind: "answer", path: "A", recordIds: ["tool:zocks"],
  blocked: false, inputTokens: 0, outputTokens: 0, costUsd: 0, latencyMs: 5, ...over,
});

// Q4: 90 days of entries, then weekly totals only. L4: a report marks its entry.
describe("memoryStore", () => {
  it("adds up one month's spend and keeps months apart", async () => {
    const { store } = memoryStore();
    await store.addSpend("2026-12", 1.5);
    expect(await store.addSpend("2026-12", 2)).toBe(3.5);
    expect(await store.addSpend("2027-01", 0)).toBe(0);
  });

  it("rolls old entries into weekly totals that hold no question text, and keeps newer ones", async () => {
    const { store, entries, weeks } = memoryStore();
    // September 14, 2026 is a Monday; the 20th is that week's Sunday.
    await store.append(entry({ id: "a", date: "2026-09-14", reported: "Out of date" }));
    await store.append(entry({ id: "b", date: "2026-09-20", kind: "needs context", path: "C", blocked: true, inputTokens: 100, outputTokens: 10, costUsd: 0.25, event: "cap", modelMismatch: true }));
    await store.append(entry({ id: "c", date: "2026-09-21" }));
    await store.count("2026-09-16", "rate limit");

    await store.rollUp("2026-09-21");

    expect(entries.map((e) => e.id)).toEqual(["c"]);
    expect(Object.fromEntries(weeks)).toEqual({
      "2026-09-14": {
        questions: 2, "kind:answer": 1, "kind:needs context": 1, "path:A": 1, "path:C": 1, "reported:Out of date": 1,
        blocked: 1, modelMismatch: 1, "event:cap": 1, "event:rate limit": 1, inputTokens: 100, outputTokens: 10, costUsd: 0.25,
      },
    });
  });

  it("marks a report on its entry and ignores an unknown id", async () => {
    const { store, entries } = memoryStore();
    await store.append(entry({ id: "a" }));
    await store.markReport("a", "Didn't help");
    await store.markReport("zzz", "Out of date");
    expect(entries.map((e) => e.reported)).toEqual(["Didn't help"]);
  });
});
