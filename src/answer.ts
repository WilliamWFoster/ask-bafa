import { tools } from "../snapshot/tools";
import { asOfLabel, extraFor } from "../snapshot/pricing";

export type Citation = { label: string; url: string };

export type Answer = {
  text: string;
  citations: Citation[];
  /** A = code only, B = hybrid, C = model for every question. */
  path: "A" | "B" | "C";
  costUsd: number;
  latencyMs: number;
};

const SITE = "https://bestaiforadvisors.com";
const INVESTMENT_ADVICE = /\bstocks?\b/;

/**
 * The tool named in the question, as whole words. A tool can be named by its full name
 * ("Redtail CRM") or its slug read as words ("redtail", "asset map"). The longest match wins.
 */
function findTool(q: string) {
  const mentioned = (term: string) =>
    new RegExp(`(?<![a-z0-9])${term.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![a-z0-9])`).test(q);
  const matchLength = (t: (typeof tools)[number]) =>
    Math.max(0, ...[t.name, t.slug.replace(/-/g, " ")].filter(mentioned).map((term) => term.length));
  return tools
    .map((t) => ({ t, len: matchLength(t) }))
    .filter((m) => m.len > 0)
    .sort((a, b) => b.len - a.len)[0]?.t;
}

export async function answer(question: string): Promise<Answer> {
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
  // Call the source a pricing page only when its URL is one; "website" is never false.
  const sourceNoun = /pricing/i.test(extra.source) ? "pricing page" : /demo/i.test(extra.source) ? "demo page" : "website";
  const sourceName = extra.sourceLabel ?? `${tool.name}'s ${sourceNoun}`;
  // No plans, or every plan says "Contact vendor": no price is published.
  const unpublished = extra.plans.every((p) => p.price === "Contact vendor");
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
    costUsd: 0,
    latencyMs: performance.now() - start,
  };
}
