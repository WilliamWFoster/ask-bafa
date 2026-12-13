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

  const tool = tools.find((t) => q.includes(t.name.toLowerCase()));
  const extra = tool && extraFor(tool.slug);
  if (!tool || !extra) throw new Error("no matching tool (slice 2 adds the decline path)");

  const plans = extra.plans
    .map((p) => `${p.name}: ${p.price}${p.note ? ` (${p.note})` : ""}`)
    .join("; ");
  const text = `${tool.name} pricing, from its pricing page as checked on ${asOfLabel(tool.slug)}: ${plans}.`;

  return {
    text,
    citations: [
      { label: `${tool.name} on Best AI for Advisors`, url: `${SITE}/tools/${tool.slug}/` },
      { label: `${tool.name} pricing page`, url: extra.source },
    ],
    path: "A",
    costUsd: 0,
    latencyMs: performance.now() - start,
  };
}
