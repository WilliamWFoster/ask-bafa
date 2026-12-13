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

export async function answer(question: string): Promise<Answer> {
  const start = performance.now();
  const q = question.toLowerCase();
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
