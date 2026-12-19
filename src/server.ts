// The safe wrapper around answer() (checklist piece 6): scrubber, switch, rate limit, cap, log, reports.
// Web-standard Request in, Response out. The contract the website reads is docs/http-contract.md.
import { answer, type Generate } from "./answer";
import { costUsd, MODEL_PRICE } from "./prices";
import { scrub } from "./scrub";
import { SITE, TALK, type Answer, type Setup } from "./shape";
import { REPORT_REASONS, type LogEntry, type LogEvent, type ReportReason, type Store } from "./store";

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
  /** Without one, the server runs on code alone. */
  generate?: Generate;
  /** The only sites whose pages may call this, e.g. "https://bestaiforadvisors.com". */
  origins: readonly string[];
  now?: () => Date;
};

/** Handles one request. `visitor` (an IP address) only counts requests in memory; it is never stored or logged. */
export type Handler = (req: Request, visitor: string) => Promise<Response>;

export function createHandler(opts: ServerOptions): Handler {
  const now = opts.now ?? (() => new Date());

  let rolledUpOn = "";

  async function ask(asked: string, setup: Setup): Promise<PublicAnswer> {
    const start = performance.now();
    const date = now().toISOString().slice(0, 10);
    const { text: question, sure } = scrub(asked);
    const position = await attempt(() => opts.store.readSwitch());
    const call: ModelCall = { inputTokens: 0, outputTokens: 0, costUsd: 0, event: position ? undefined : "store down" };

    let a: Answer;
    if (position?.value === "all-off") {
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
  async function rollUp(date: string) {
    if (rolledUpOn === date) return;
    rolledUpOn = date;
    const before = new Date(Date.parse(date) - KEEP_DAYS * 86_400_000).toISOString().slice(0, 10);
    await attempt(() => opts.store.rollUp(before));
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
        // An HTTP status means the API turned the call away unbilled. Anything else may have been billed, so it stays counted.
        if (typeof (err as { status?: unknown })?.status === "number") await add(-worst);
        else call.costUsd = worst;
        throw err;
      }
    };
  }

  return async (req) => {
    const { question, setup } = await req.json();
    return Response.json(await ask(question, setup));
  };
}

/** What happened on the model side of one question, for its log entry. */
type ModelCall = Pick<LogEntry, "inputTokens" | "outputTokens" | "costUsd" | "model" | "event">;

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
