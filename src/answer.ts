import { tools } from "../snapshot/tools";
import { asOfLabel, extraFor, vendorSourceNoun } from "../snapshot/pricing";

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

/** The tool whose full name appears as whole words in the question; the longest name wins. */
function findTool(q: string) {
  const mentioned = (name: string) =>
    new RegExp(`(?<![a-z0-9])${name.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![a-z0-9])`).test(q);
  return tools
    .filter((t) => mentioned(t.name))
    .sort((a, b) => b.name.length - a.name.length)[0];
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
  if (!tool || !extra) throw new Error("no matching tool (slice 2 adds the decline path)");

  const checked = asOfLabel(tool.slug);
  const unpublished = extra.plans.length === 0;
  const plans = extra.plans
    .map((p) => `${p.name}: ${p.price}${p.note ? ` (${p.note})` : ""}`)
    .join("; ");
  const text = unpublished
    ? `${tool.name} pricing: not found. ${tool.name} does not publish a price on its site, as checked on ${checked}. Contact ${tool.name} for a quote.`
    : `${tool.name} pricing, from its pricing page as checked on ${checked}: ${plans}.`;
  const sourceNoun = { "pricing page": "pricing page", "demo page": "demo page", source: "website" }[vendorSourceNoun(tool.slug)];

  return {
    text,
    citations: [
      { label: `${tool.name} on Best AI for Advisors`, url: `${SITE}/tools/${tool.slug}/` },
      { label: extra.sourceLabel ?? `${tool.name}'s ${sourceNoun}`, url: extra.source },
    ],
    path: "A",
    costUsd: 0,
    latencyMs: performance.now() - start,
  };
}
