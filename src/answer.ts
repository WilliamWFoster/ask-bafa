import { tools } from "../snapshot/tools";
import { asOfLabel, extraFor } from "../snapshot/pricing";
import { costUsd } from "./prices";

export type Citation = { label: string; url: string };

export type Answer = {
  text: string;
  citations: Citation[];
  /** A = code only, B = hybrid, C = model for every question. */
  path: "A" | "B" | "C";
  costUsd: number;
  latencyMs: number;
};

/** The one seam for model calls (S1). Tests pass a fake; `npm run eval:live` passes the real one. */
export type Generate = (prompt: { system: string; user: string }) => Promise<{
  text: string;
  inputTokens: number;
  outputTokens: number;
}>;

/** What the model must return (S2), as structured output. */
export const REPLY_SCHEMA = {
  type: "object",
  properties: {
    answer: { type: "string" },
    recordIds: { type: "array", items: { type: "string" } },
    notFound: { type: "boolean" },
  },
  required: ["answer", "recordIds", "notFound"],
  additionalProperties: false,
} as const;

const SYSTEM_PROMPT = [
  "You answer questions about AI tools for financial advisors, using only the records given.",
  "List in recordIds the id of every record you used.",
  'If the records do not cover the question, set notFound to true and say "not found".',
  "Do not give investment, legal or compliance advice.",
  "Do not use em dashes.",
].join(" ");

const SITE = "https://bestaiforadvisors.com";
const INVESTMENT_ADVICE = /\bstocks?\b/;

/**
 * The tool named in the question, as whole words, longest match first, in two tiers:
 * 1. full names ("Redtail CRM") and one-word slugs ("redtail", "advisor360");
 * 2. only if nothing matched, multi-word slugs read as words ("asset map", "trust and will").
 * Multi-word slugs come last because some read as ordinary phrases ("trust and will").
 */
function findTool(q: string) {
  const mentioned = (term: string) =>
    new RegExp(`(?<![a-z0-9])${term.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![a-z0-9])`).test(q);
  const longestMatch = (termsOf: (t: (typeof tools)[number]) => string[]) =>
    tools
      .map((t) => ({ t, len: Math.max(0, ...termsOf(t).filter(mentioned).map((term) => term.length)) }))
      .filter((m) => m.len > 0)
      .sort((a, b) => b.len - a.len)[0]?.t;
  return (
    longestMatch((t) => (t.slug.includes("-") ? [t.name] : [t.name, t.slug])) ??
    longestMatch((t) => (t.slug.includes("-") ? [t.slug.replace(/-/g, " ")] : []))
  );
}

export async function answer(question: string, opts: { generate?: Generate } = {}): Promise<Answer> {
  const start = performance.now();
  const q = question.toLowerCase();

  // Decline check runs before tool lookup, so naming a tool cannot override it.
  if (INVESTMENT_ADVICE.test(q)) {
    return {
      text: "Ask BAFA describes what Best AI for Advisors' directory says about AI tools. It does not give investment, legal or compliance advice.",
      citations: [{ label: "How Best AI for Advisors reviews tools", url: `${SITE}/methodology/` }],
      path: "A",
      costUsd: 0,
      latencyMs: performance.now() - start,
    };
  }

  const tool = findTool(q);
  const extra = tool && extraFor(tool.slug);
  if (!tool || !extra) throw new Error("no matching tool (the unknown-tool \"not found\" answer is a later slice)");

  const checked = asOfLabel(tool.slug);

  let spentUsd = 0; // a model call that fell back to code was still paid for
  // AI path (design C): only when a model adapter is passed (S3).
  if (opts.generate) {
    const records = [
      { id: `tool:${tool.slug}`, ...tool },
      { id: `pricing:${tool.slug}`, checked, ...extra },
    ];
    // A failed call (rate limit, overload, network) gives no reply and no usage to bill.
    // Logging failures belongs to the spend-logging slice (8).
    let reply: Awaited<ReturnType<Generate>> | undefined;
    try {
      reply = await opts.generate({
        system: SYSTEM_PROMPT,
        user: `Records:\n${JSON.stringify(records)}\n\nQuestion: ${question}`,
      });
    } catch {
      reply = undefined;
    }
    spentUsd = reply ? costUsd(reply.inputTokens, reply.outputTokens) : 0;
    const parsed = reply && parseReply(reply.text);
    // A failed call, a refusal or an unparseable reply falls through to the code path below (S2).
    if (parsed) {
      // Code, not the model, turns record IDs into links (S2).
      const linkFor: Record<string, Citation> = {
        [`tool:${tool.slug}`]: { label: `${tool.name} on Best AI for Advisors`, url: `${SITE}/tools/${tool.slug}/` },
        [`pricing:${tool.slug}`]: { label: extra.sourceLabel ?? `${tool.name}'s pricing source`, url: extra.source },
      };
      return {
        text: parsed.answer,
        citations: parsed.recordIds.flatMap((id) => linkFor[id] ?? []),
        path: "C",
        costUsd: spentUsd,
        latencyMs: performance.now() - start,
      };
    }
  }
  // Call the source a pricing page only when its URL is one; "website" is never false.
  const sourceNoun = /pricing/i.test(extra.source) ? "pricing page" : /demo/i.test(extra.source) ? "demo page" : "website";
  const sourceName = extra.sourceLabel ?? `${tool.name}'s ${sourceNoun}`;
  // No plan price contains a number ("Contact vendor", "Contact sales", "Custom", or no plans):
  // no price is published. Checked against every tool in the 2026-12-13 snapshot.
  const unpublished = !extra.plans.some((p) => /\d/.test(p.price));
  const plans = extra.plans
    .map((p) => `${p.name}: ${p.price}${p.note ? ` (${p.note})` : ""}`)
    .join("; ");
  const text = unpublished
    ? `${tool.name} pricing: not found. ${tool.name} does not publish a price on its site, as checked on ${checked}. Contact ${tool.name} for a quote.`
    : `${tool.name} pricing, from ${sourceName} as checked on ${checked}: ${plans}.`;

  return {
    text,
    citations: [
      { label: `${tool.name} on Best AI for Advisors`, url: `${SITE}/tools/${tool.slug}/` },
      { label: sourceName, url: extra.source },
    ],
    path: "A",
    costUsd: spentUsd,
    latencyMs: performance.now() - start,
  };
}

type Reply = { answer: string; recordIds: string[]; notFound: boolean };

/** The model's reply in the REPLY_SCHEMA shape, or undefined when it is anything else. */
function parseReply(text: string): Reply | undefined {
  try {
    const r = JSON.parse(text);
    const ok =
      typeof r?.answer === "string" &&
      Array.isArray(r.recordIds) &&
      r.recordIds.every((id: unknown) => typeof id === "string") &&
      typeof r.notFound === "boolean";
    return ok ? r : undefined;
  } catch {
    return undefined;
  }
}
