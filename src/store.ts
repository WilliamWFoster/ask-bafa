// What the server keeps (Q4, L4, L11): the question log, the month's spend and the switch.
// The real one will sit on a store connected through Vercel; memoryStore() is for tests and local play.
import type { Answer } from "./shape";

/** L11. Kept in the store and read on every question, so no deploy is needed. */
export type Switch = "on" | "ai-off" | "all-off";

/** L4: the three fixed reasons, word for word. There is no free text. */
export const REPORT_REASONS = ["Wrong or misleading", "Out of date", "Didn't help"] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];

/** L10 and L9: why a question got no model answer. "gated" is a question with no tool and no category word. */
export type LogEvent = "cap" | "rate limit" | "api down" | "store down" | "gated" | "error";

/** One question. Never an IP, a cookie, a device detail or the setup panel (Q4). */
export type LogEntry = {
  id: string;
  /** The UTC day, "2026-12-19". */
  date: string;
  /** Scrubbed. Missing when the scrubber was not sure. */
  question?: string;
  kind: Answer["kind"];
  path: Answer["path"];
  recordIds: string[];
  blocked: boolean;
  inputTokens: number;
  outputTokens: number;
  costUsd: number;
  latencyMs: number;
  /** L12: the model the API reported, and whether it differs from MODEL_PRICE.model. */
  model?: string;
  modelMismatch?: true;
  event?: LogEvent;
  reported?: ReportReason;
};

export interface Store {
  append(entry: LogEntry): Promise<void>;
  /** An unknown id does nothing. */
  markReport(id: string, reason: ReportReason): Promise<void>;
  /** Anything but the three positions is read as "ai-off", so a new store starts with the AI off. */
  readSwitch(): Promise<Switch | undefined>;
  /** Adds (or with a minus, gives back) dollars and returns the month's new total. Must be one atomic step: the cap depends on it. 0 reads it. */
  addSpend(month: string, usd: number): Promise<number>;
  /** Adds one to a weekly total for something that gets no entry of its own. */
  count(date: string, event: LogEvent): Promise<void>;
  /** Moves entries dated before `before` into weekly totals and deletes them, as one step. */
  rollUp(before: string): Promise<void>;
}

/** The Monday that starts a date's week. */
export function weekOf(date: string): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
}

/** What one entry adds to its week: numbers only, no text and no record IDs. */
export function tally(e: LogEntry): Record<string, number> {
  return {
    questions: 1,
    [`kind:${e.kind}`]: 1,
    [`path:${e.path}`]: 1,
    ...(e.blocked && { blocked: 1 }),
    ...(e.modelMismatch && { modelMismatch: 1 }),
    ...(e.event && { [`event:${e.event}`]: 1 }),
    ...(e.reported && { [`reported:${e.reported}`]: 1 }),
    inputTokens: e.inputTokens,
    outputTokens: e.outputTokens,
    costUsd: e.costUsd,
  };
}

/** An in-memory store, with its contents in reach for tests. Everything is gone when the process ends. */
export function memoryStore(position: Switch = "on"): { store: Store; entries: LogEntry[]; weeks: Map<string, Record<string, number>> } {
  const entries: LogEntry[] = [];
  const weeks = new Map<string, Record<string, number>>();
  const spend = new Map<string, number>();
  const add = (date: string, counts: Record<string, number>) => {
    const week = weeks.get(weekOf(date)) ?? {};
    for (const [k, n] of Object.entries(counts)) week[k] = (week[k] ?? 0) + n;
    weeks.set(weekOf(date), week);
  };
  const store: Store = {
    append: async (entry) => void entries.push(entry),
    markReport: async (id, reason) => {
      const entry = entries.find((e) => e.id === id);
      if (entry) entry.reported = reason;
    },
    readSwitch: async () => position,
    addSpend: async (month, usd) => {
      const total = (spend.get(month) ?? 0) + usd;
      spend.set(month, total);
      return total;
    },
    count: async (date, event) => add(date, { [`event:${event}`]: 1 }),
    rollUp: async (before) => {
      const old = entries.filter((e) => e.date < before);
      for (const e of old) add(e.date, tally(e));
      entries.splice(0, entries.length, ...entries.filter((e) => e.date >= before));
    },
  };
  return { store, entries, weeks };
}
