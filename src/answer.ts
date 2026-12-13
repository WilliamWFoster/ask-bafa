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
 * The tool named in the question, as whole words. Full names ("Redtail CRM") are tried first;
 * only if none matches, slugs read as words ("redtail", "asset map"). Within each, the longest wins.
 * Slugs come second because some read as ordinary phrases ("trust and will").
 */
function findTool(q: string) {
  const mentioned = (term: string) =>
    new RegExp(`(?<![a-z0-9])${term.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![a-z0-9])`).test(q);
  const longestMatch = (termOf: (t: (typeof tools)[number]) => string) =>
    tools
      .filter((t) => mentioned(termOf(t)))
      .sort((a, b) => termOf(b).length - termOf(a).length)[0];
  return longestMatch((t) => t.name) ?? longestMatch((t) => t.slug.replace(/-/g, " "));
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
    costUsd: 0,
    latencyMs: performance.now() - start,
  };
}
