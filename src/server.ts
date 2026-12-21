// The safe wrapper around answer() (checklist piece 6): scrubber, switch, rate limit, cap, log, reports.
// Web-standard Request in, Response out. The contract the website reads is docs/http-contract.md.
import { timingSafeEqual } from "node:crypto";
import { answer, type Generate } from "./answer";
import { parseSetup } from "./connect";
import { costUsd, MODEL_PRICE } from "./prices";
import { scrub } from "./scrub";
import { SITE, TALK, type Answer, type Setup } from "./shape";
import { REPORT_REASONS, type LogEntry, type ReportReason, type Store } from "./store";

/** Q2: the hard monthly limit on model spend. Never shown to a visitor (L10). */
export const MONTHLY_CAP_USD = 10;
/** Awaiting William's confirmation. */
export const QUESTIONS_PER_MINUTE = 10;
export const MAX_QUESTION_CHARS = 500;
/** The max_tokens src/anthropic-generate.ts asks for; a test keeps them equal. */
export const MAX_REPLY_TOKENS = 1000;

/** Room for the reply schema and message wrapping, which the prompt text does not show. */
const PROMPT_OVERHEAD_TOKENS = 2000;
const MAX_BODY_CHARS = 5000;
const STORE_TIMEOUT_MS = 1500;
/** Q4: how long a question stays in the log. */
const KEEP_DAYS = 90;

const RATE_LIMITED = "You're asking faster than I can keep up. Try again in a minute.";
const PAUSED = "Ask BAFA is paused for a check.";
const PAUSED_LINKS = [
  { label: "Find a tool on Best AI for Advisors", url: `${SITE}/tool-finder/` },
  { label: "How Best AI for Advisors reviews tools", url: `${SITE}/methodology/` },
  TALK,
];

/** What a visitor gets. Picked field by field, so a new internal field stays in. */
export type PublicAnswer = Pick<Answer, "kind" | "text" | "lead" | "proof" | "links" | "next" | "warnings" | "citations" | "disclosures"> & {
  /** Names this answer in a report. Null when there is no log entry to mark, so no Report button. */
  id: string | null;
};

export type ServerOptions = {
  store: Store;
  /** Without one, the server runs on code alone. For real calls pass confirmedGenerate(), never a bare adapter. */
  generate?: Generate;
  /** The only sites whose pages may call this, e.g. "https://bestaiforadvisors.com". */
  origins: readonly string[];
  now?: () => Date;
  /** Turns on GET /api/rollup for a daily job, which sends "Authorization: Bearer <secret>". Without it the route does not exist. */
  rollUpSecret?: string;
};

/** Handles one request. `visitor` (an IP address) only counts requests in memory; it is never stored or logged. */
export type Handler = (req: Request, visitor: string) => Promise<Response>;

export function createHandler(opts: ServerOptions): Handler {
  const now = opts.now ?? (() => new Date());

  let rolledUpOn = "";
  /** All-off stays in force when a later read of the switch fails. */
  let pausedAtLastRead = false;

  async function ask(asked: string, setup: Setup): Promise<PublicAnswer> {
    const start = performance.now();
    const date = now().toISOString().slice(0, 10);
    const { text: question, sure } = scrub(asked);
    const position = await attempt(() => opts.store.readSwitch());
    const call: ModelCall = { inputTokens: 0, outputTokens: 0, costUsd: 0, event: position ? undefined : "store down" };

    if (position) pausedAtLastRead = position.value === "all-off";

    let a: Answer;
    if (pausedAtLastRead) {
      a = paused();
    } else {
      // Unreadable, empty or misspelled counts as ai-off (L11). A doubtful question stays off the API (Q4).
      const generate = position?.value === "on" && sure ? opts.generate && metered(opts.generate, date.slice(0, 7), call) : undefined;
      const base = { setup, today: now() };
      a = await answer(question, { ...base, generate, aiOff: !generate });
      // Over the cap or no reply from the API: the same question again, as if the AI were off (L10).
      if (generate && call.event) a = await answer(question, { ...base, aiOff: true });
      if (!call.event && a.kind === "needs context" && a.path === "A") call.event = "gated";
    }

    const entry: LogEntry = {
      id: crypto.randomUUID(),
      date,
      ...(sure && { question }),
      kind: a.kind,
      path: a.path,
      recordIds: a.recordIds,
      blocked: a.blocked === true,
      inputTokens: call.inputTokens,
      outputTokens: call.outputTokens,
      costUsd: call.costUsd,
      latencyMs: Math.round(performance.now() - start),
      ...(call.model && { model: call.model }),
      ...(call.model && call.model !== MODEL_PRICE.model && { modelMismatch: true }),
      ...(call.event && { event: call.event }),
    };
    const [saved] = await Promise.all([attempt(() => opts.store.append(entry)), rollUp(date)]);
    return toPublic(a, saved ? entry.id : null);
  }

  /** Once a day per running copy, so no scheduled job is needed while questions come in. */
  async function rollUp(date: string): Promise<boolean> {
    if (rolledUpOn === date) return true;
    const before = new Date(Date.parse(date) - KEEP_DAYS * 86_400_000).toISOString().slice(0, 10);
    if (!(await attempt(() => opts.store.rollUp(before)))) return false;
    rolledUpOn = date;
    return true;
  }

  /** `generate` behind the cap: sets the worst case aside first, then settles on what the reply cost. */
  function metered(generate: Generate, month: string, call: ModelCall): Generate {
    const add = (usd: number) => attempt(() => opts.store.addSpend(month, usd));
    return async (prompt) => {
      // A token is at least one byte, so the byte count is never too low.
      const bytes = new TextEncoder().encode(prompt.system + prompt.user).length;
      const worst = costUsd(bytes + PROMPT_OVERHEAD_TOKENS, MAX_REPLY_TOKENS);
      const total = await add(worst);
      if (!total) {
        call.event = "store down";
        throw new Error("spend unknown");
      }
      if (!(total.value <= MONTHLY_CAP_USD)) {
        call.event = "cap";
        await add(-worst);
        throw new Error("over the cap");
      }
      try {
        const reply = await generate(prompt);
        Object.assign(call, { inputTokens: reply.inputTokens, outputTokens: reply.outputTokens, model: reply.model, costUsd: costUsd(reply.inputTokens, reply.outputTokens) });
        await add(call.costUsd - worst);
        return reply;
      } catch (err) {
        call.event = "api down";
        if (refusedUnbilled(err)) await add(-worst);
        else call.costUsd = worst;
        throw err;
      }
    };
  }

  async function report(body: unknown): Promise<void> {
    const { id, reason } = fieldsOf(body);
    if (typeof id !== "string" || !UUID.test(id) || !REPORT_REASONS.includes(reason as ReportReason)) return;
    await attempt(() => opts.store.markReport(id, reason as ReportReason));
  }

  const mayAsk = rateLimiter();
  const mayReport = rateLimiter();

  return async (req, visitor) => {
    const origin = req.headers.get("origin");
    const headers: Record<string, string> = { vary: "Origin", "cache-control": "no-store" };
    const send = (status: number, body?: object) => (body ? Response.json(body, { status, headers }) : new Response(null, { status, headers }));
    const refuse = (status: number, error: string) => send(status, { error });
    if (origin !== null) {
      if (!opts.origins.includes(origin)) return refuse(403, "This site can't use Ask BAFA.");
      headers["access-control-allow-origin"] = origin;
    }
    const { pathname } = new URL(req.url);
    // The 90 days hold on days with no questions too. A cron job sends no Origin header.
    if (pathname === "/api/rollup" && opts.rollUpSecret) {
      if (!sameSecret(req.headers.get("authorization") ?? "", `Bearer ${opts.rollUpSecret}`)) return refuse(401, "Not allowed.");
      if (req.method !== "GET") {
        headers.allow = "GET";
        return refuse(405, "Use GET.");
      }
      return send((await rollUp(now().toISOString().slice(0, 10))) ? 204 : 503);
    }
    if (pathname !== "/api/ask" && pathname !== "/api/report") return refuse(404, "Not found.");
    if (req.method === "OPTIONS") {
      Object.assign(headers, { "access-control-allow-methods": "POST", "access-control-allow-headers": "content-type", "access-control-max-age": "86400" });
      return send(204);
    }
    if (req.method !== "POST") {
      headers.allow = "POST";
      return refuse(405, "Use POST.");
    }

    try {
      const time = now().getTime();
      if (pathname === "/api/ask" && !mayAsk(visitor, time)) {
        await attempt(() => opts.store.count(now().toISOString().slice(0, 10), "rate limit"));
        return send(200, toPublic(template("rate limited", RATE_LIMITED), null));
      }
      if (pathname === "/api/report" && !mayReport(visitor, time)) return send(204);

      if (Number(req.headers.get("content-length")) > MAX_BODY_CHARS) return refuse(413, "That's too long to read.");
      const raw = await req.text();
      if (raw.length > MAX_BODY_CHARS) return refuse(413, "That's too long to read.");
      let body: unknown;
      try {
        body = JSON.parse(raw);
      } catch {
        return refuse(400, "That request wasn't valid JSON.");
      }

      if (pathname === "/api/report") {
        await report(body);
        return send(204);
      }
      const { question, setup } = fieldsOf(body);
      if (typeof question !== "string" || !question.trim()) return refuse(400, "Please type a question.");
      if (question.trim().length > MAX_QUESTION_CHARS) return refuse(400, `Please keep your question to ${MAX_QUESTION_CHARS} characters or fewer.`);
      return send(200, await ask(question.trim(), parseSetup(setup)));
    } catch {
      // The error's own words could hold a key, an address or the question, so only the fact is counted.
      await attempt(async () => opts.store.count(now().toISOString().slice(0, 10), "error"));
      return refuse(500, "Something went wrong. Please try again.");
    }
  };
}

const UUID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const fieldsOf = (value: unknown): Record<string, unknown> => (typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {});

/**
 * True while a visitor is under the limit. Visitors live only here, for a minute, in memory.
 * shortcut: each running copy of the server counts on its own, move the count to the store if real traffic gets around it.
 */
function rateLimiter(): (visitor: string, time: number) => boolean {
  const seen = new Map<string, number[]>();
  return (visitor, time) => {
    for (const [v, times] of seen) if (times[times.length - 1] <= time - 60_000) seen.delete(v);
    const recent = (seen.get(visitor) ?? []).filter((t) => t > time - 60_000);
    if (recent.length >= QUESTIONS_PER_MINUTE) return false;
    seen.set(visitor, [...recent, time]);
    return true;
  };
}

/** What happened on the model side of one question, for its log entry. */
type ModelCall = Pick<LogEntry, "inputTokens" | "outputTokens" | "costUsd" | "model" | "event">;

/**
 * True when the API turned the call away before doing any work: a 4xx, or 529 (overloaded).
 * A timeout, a dropped connection or a 5xx may come after the work was done and billed.
 */
function refusedUnbilled(err: unknown): boolean {
  const status = (err as { status?: unknown } | null)?.status;
  return typeof status === "number" && ((status >= 400 && status < 500 && status !== 408) || status === 529);
}

/** Compares in constant time, so the secret can't be guessed from how long a refusal takes. */
function sameSecret(given: string, expected: string): boolean {
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** A store call that cannot throw or hang: undefined when the store is down or slow. */
async function attempt<T>(work: () => Promise<T>): Promise<{ value: T } | undefined> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const late = new Promise<never>((_, reject) => (timer = setTimeout(() => reject(new Error("store timeout")), STORE_TIMEOUT_MS)));
    return { value: await Promise.race([work(), late]) };
  } catch {
    return undefined;
  } finally {
    clearTimeout(timer);
  }
}

function paused(): Answer {
  return { ...template("paused", PAUSED), links: PAUSED_LINKS, citations: PAUSED_LINKS };
}

/** A fixed reply that cites no record. */
function template(kind: Answer["kind"], text: string): Answer {
  return { kind, text, lead: text, proof: [], links: [], next: [], warnings: [], citations: [], recordIds: [], disclosures: [], path: "A", costUsd: 0, latencyMs: 0 };
}

function toPublic(a: Answer, id: string | null): PublicAnswer {
  const { kind, text, lead, proof, links, next, warnings, citations, disclosures } = a;
  return { id, kind, text, lead, proof, links, next, warnings, citations, disclosures };
}
