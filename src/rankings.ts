// Category questions with no tool named (L7): quote BAFA's published ranking. Code never ranks or reorders.
import { roundupBySlug, roundupForCategory, roundupHref, type Roundup } from "../snapshot/data/roundups";
import { categoryBySlug } from "../snapshot/data/categories";
import { toolBySlug } from "../snapshot/data/tools";
import { list, mentions, priceAge, pricesBacked, sourceOf } from "./connect";
import { ask, CONTEXT_NEXT, pageRecords, SITE, TALK, toolPage, type Citation, type Proof, type Reply, type Setup } from "./shape";
import { CATEGORY_WORDS, sentencesOf } from "./text";

/** How many published picks a reply quotes. William has not confirmed 3 yet. */
export const PICKS_SHOWN = 3;

/** Published rankings on a narrower topic than a site category, by roundup slug. */
const TOPICS: [roundup: string, words: RegExp][] = [
  ["client-onboarding", /\bonboarding\b|\baccount opening\b/],
  ["portfolio-risk", /\bportfolio risk\b|\brisk (?:tools?|software|analysis|tolerance|assessment)\b|\bstress[- ]test/],
  ["tax-planning", /\btax[- ]planning\b/],
  ["investment-research", /\binvestment research\b/],
  ["video-social-content", /\bvideos?\b/],
];
const FREE = /\bfree\b(?! (?:up|time|call|trials?)\b)/;
/** Rankings about a kind of firm or AI tools in general: only when the question names no narrower topic. */
const GENERAL: [roundup: string, words: RegExp][] = [
  ["free-ai-tools", new RegExp(String.raw`${FREE.source}.*\b(?:ai|tools?|software|apps?)\b`)],
  ["small-rias", /\b(?:ai|tools?|software)\b.*\b(?:rias?|small (?:firm|practice)|solo)\b|\b(?:rias?|small (?:firm|practice)|solo)\b.*\b(?:ai|tools?|software)\b/],
  ["ai-tools-for-financial-advisors", /\bai tools?\b|\b(?:ai|tools?|software) for (?:financial )?advis[eo]rs\b/],
];
/** For a category with no ranking: the closest published one, and the question that gets it. None is honest for advisor websites. */
const CLOSEST: Record<string, { roundup: string; question: string }> = {
  "document-analysis": { roundup: "tax-planning", question: "What is the best AI for tax planning?" },
};
const CLOSEST_FREE = { roundup: "free-ai-tools", question: "What are the best free AI tools?" };

// Like price questions in answer.ts: a list of phrasings that count, so a missed one fails safe.
const THING = String.raw`(?:tools?|software|crms?|apps?|notetakers?|platforms?|ai)\b`;
const ASKS_FOR_PICKS = new RegExp(
  [
    String.raw`\b(?:best|top|recommend\w*|rank\w*|suggest\w*|which|any)\b|\bgood ${THING}`,
    String.raw`\bshould (?:i|we|an?(?: \S+){1,3}) (?:use|buy|pick|choose|get|try|start with|consider)\b`,
    String.raw`\bwhat (?!(?:do|does|did|is an?|can)\b)(?:\S+ ){0,2}${THING}`,
    String.raw`\bthere an? (?:\S+ ){0,2}${THING}`,
  ].join("|"),
);
/** "CRM for a small RIA": a topic with no other question in it. */
const OTHER_QUESTION = /\b(?:how|why|when|where|who|what|do|does|did|can|could|is|are|will|would|should|my|our)\b/;
const COST = /\bcosts?\b|\bhow much\b|\bpric(?:e|es|ed|ing)\b|\bcheap|\bexpensive\b|\baffordabl|\bfree trials?\b|\$\d/;
const BEST = /\b(?:best|top|recommend\w*)\b(?! (?:prices?|deals?|value)\b)/;
/** The published order says nothing about these, so it would read as a claim about the picks, or as the list to avoid (L2, L18). */
const NOT_RANKED = /\b(?:compliant|compl(?:y|ies)|appro\w+|allowed|certified|soc ?2|iso ?27001|gdpr|hipaa|(?<!social )secur\w+|safe\w*|encrypt\w*|privacy|private|protect\w*|trustworthy|train(?:s|ed|ing)? (?:\w+ ){0,3}(?:on|ai|data|models?)|avoid|worst|worse|bad|least|skip|not|cannot|no|never|without)\b|n['’]t\b/;
/** "We don't have a CRM" is about the asker, not the tool. */
const ASKER_NEGATION = /\b(?:i|we) (?:(?:do|have|are|can|am|did) ?not?|(?:do|have|are|ca|did)n['’]t)\b/g;

/** The first topic the question names. "my CRM" is what the asker already has, so it counts last. */
function topicOf(q: string): { category: string } | { roundup: string } | undefined {
  const words = (slug: string) => new RegExp(String.raw`(?<![a-z0-9])(?:${CATEGORY_WORDS[slug].join("|")})s?(?![a-z0-9])`);
  const found = [
    ...TOPICS.map(([roundup, re]) => ({ topic: { roundup }, at: q.search(re) })),
    ...Object.keys(CATEGORY_WORDS).map((category) => ({ topic: { category }, at: q.search(words(category)) })),
  ].filter((f) => f.at >= 0);
  const owned = (at: number) => (/\b(?:my|our) $/.test(q.slice(0, at)) ? 1 : 0);
  found.sort((a, b) => owned(a.at) - owned(b.at) || a.at - b.at);
  if (found.length > 0) return found[0].topic;
  const general = GENERAL.find(([, re]) => re.test(q));
  return general && { roundup: general[0] };
}

/** The BAFA page for the category a question names. */
export function categoryPage(question: string): Citation | undefined {
  const topic = topicOf(question.toLowerCase());
  return topic && "category" in topic ? pageOfCategory(topic.category) : undefined;
}
const pageOfCategory = (slug: string): Citation => ({ label: `${categoryBySlug[slug].name} on Best AI for Advisors`, url: `${SITE}/best/${slug}/` });

/** The site's markdown as a reader sees it: "[text](url)" is its text, "[[slug]]" the tool's name. */
const plain = (s: string) => s.replace(/\[\[([^\]]+)\]\]/g, (_, slug) => toolBySlug[slug]?.name ?? slug).replace(/\[([^\]]+)\]\([^)]*\)/g, "$1");
/** L14: a sentence with a "$" figure its pricing record lacks is left out, and "[...]" shows the gap. */
const reason = (tool: string, why: string) =>
  sentencesOf(plain(why))
    .map((s) => (pricesBacked(tool, s) ? s : "[...]"))
    .join(" ");

const pageOf = (r: Roundup): Citation => ({ label: r.title, url: `${SITE}${roundupHref(r)}` });

/**
 * BAFA's published ranking for a question that names no tool, or that it has none for that category.
 * Undefined when the question names no topic or does not ask for picks (a price or how-to question).
 */
export function rankingReply(question: string, opts: { setup?: Setup; today?: Date } = {}): Reply | undefined {
  const start = performance.now();
  const q = question.toLowerCase();
  const asksCost = COST.test(q);
  const topic = topicOf(q);
  if (!topic || NOT_RANKED.test(q.replace(ASKER_NEGATION, " ")) || (asksCost && !BEST.test(q))) return undefined;
  if (!ASKS_FOR_PICKS.test(q) && OTHER_QUESTION.test(q)) return undefined;

  const r = "category" in topic ? roundupForCategory(topic.category) : roundupBySlug[topic.roundup];
  if ("category" in topic && (!r || FREE.test(q))) return noRanking(topic.category, FREE.test(q), start);
  if (!r) throw new Error(`no published ranking for ${JSON.stringify(topic)}`);

  const page = pageOf(r);
  const picks = r.picks.slice(0, PICKS_SHOWN).map((p) => ({ ...p, t: toolBySlug[p.tool] }));
  const setup = Object.values(opts.setup ?? {}).flatMap((slug) => toolBySlug[slug] ?? []);
  const fromPage = (quote: string): Proof => ({ quote, recordId: `roundup:${r.slug}`, checked: r.updated.label, url: page.url });
  const shown = picks.map((p, i) => {
    const lines = setup.filter((s) => s !== p.t).flatMap((s) => mentions(p.t, s).slice(0, 1));
    return {
      t: p.t,
      reason: fromPage(`${i + 1}. ${p.t.name}: ${reason(p.tool, p.why)}`),
      disclosure: p.disclosure ? [fromPage(p.disclosure)] : [],
      // One sentence can mention two of the advisor's tools.
      setupLines: lines.filter((l, j) => lines.findIndex((o) => o.quote === l.quote) === j),
    };
  });
  const unmentioned = setup.filter((s) => !picks.some((p) => p.t === s || mentions(p.t, s).length > 0));
  const warnings = priceAge(
    shown.flatMap((s) => [s.reason, ...s.setupLines].map((p) => ({ tool: s.t, quote: p.quote }))),
    opts.today ?? new Date(),
  );
  const lead = [
    `BAFA's published ranking "${r.title}" (updated ${r.updated.label}) starts with ${list(picks.map((p) => p.t.name))}, in that order. The reasons are quoted as published.`,
    ...(r.picks.length > picks.length ? [`Its page has all ${r.picks.length} picks.`] : []),
    ...(asksCost ? ["This order isn't by price."] : []),
    ...(unmentioned.length > 0 ? [`BAFA's records of these picks don't mention ${list(unmentioned.map((t) => t.name))}. Ask the vendors.`] : []),
  ].join(" ");
  const citations = [page, ...shown.filter((s) => s.setupLines.length > 0).flatMap((s) => [toolPage(s.t), ...s.setupLines.flatMap(sourceOf)])];
  return {
    kind: "answer",
    lead,
    text: [
      lead,
      ...shown.flatMap((s) => [s.reason.quote, ...s.disclosure.map((d) => d.quote), ...s.setupLines.map((l) => `From BAFA's record of ${s.t.name}: "${l.quote}" (checked ${l.checked})`)]),
      ...warnings,
    ].join(" "),
    proof: shown.flatMap((s) => [s.reason, ...s.disclosure, ...s.setupLines]),
    warnings,
    next: picks.slice(0, 3).map((p) => ask(`What does ${p.t.name} cost?`)),
    citations: citations.filter((c, i) => citations.findIndex((o) => o.url === c.url) === i),
    // Each pick's name comes from its tool record, so its disclosures (L6) apply.
    recordIds: [...new Set([`roundup:${r.slug}`, ...pageRecords(picks.map((p) => p.t)), ...shown.flatMap((s) => s.setupLines.map((l) => l.recordId))])],
    path: "A",
    costUsd: 0,
    latencyMs: performance.now() - start,
  };
}

/** L7: BAFA has no ranking for this category, so say so, offer the closest one, and link /talk/. */
function noRanking(category: string, free: boolean, start: number): Reply {
  const closest = free ? CLOSEST_FREE : CLOSEST[category];
  const r = closest && roundupBySlug[closest.roundup];
  const { short } = categoryBySlug[category];
  const lead = `BAFA hasn't published a ranking for ${free ? "free " : ""}${short}.${r ? ` The closest one it has is "${r.title}".` : ""}`;
  return {
    kind: "not found",
    lead,
    text: `${lead} You can also talk it through on a free call:`,
    proof: [],
    warnings: [],
    next: closest ? [ask(closest.question), ...CONTEXT_NEXT] : CONTEXT_NEXT,
    citations: [...(r ? [pageOf(r)] : []), ...(free ? [] : [pageOfCategory(category)]), TALK],
    recordIds: r ? [`roundup:${r.slug}`] : [],
    path: "A",
    costUsd: 0,
    latencyMs: performance.now() - start,
  };
}
