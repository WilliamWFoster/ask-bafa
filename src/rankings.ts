// Category questions with no tool named (L7): quote BAFA's published ranking. Code never ranks or reorders.
import { roundupBySlug, roundupForCategory } from "../snapshot/data/roundups";
import { categoryBySlug } from "../snapshot/data/categories";
import { toolBySlug } from "../snapshot/data/tools";
import { bestLine, list, pageOf, quoted, plain, priceAge, pricesBacked, sourceOf } from "./connect";
import { ask, CONTEXT_NEXT, pageRecords, SITE, TALK, toolPage, type Citation, type Proof, type Reply, type Setup } from "./shape";
import { CATEGORY_WORDS, sentencesOf } from "./text";

/** How many published picks a reply quotes. 3 approved by William, Dec 19, 2026. */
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

// Like price questions in answer.ts: a list of phrasings that count, so a missed one fails safe. "Which CRM had a data breach?"
// asks for a fact, and the published order would read as a list of offenders. "#" stands for the kind of tool asked about.
const THING = /\b(?:ai|tools?|software|apps?|platforms?|systems?)\b/;
const KIND = new RegExp([...TOPICS.map(([, re]) => re.source), `(?<![a-z0-9])(?:${Object.values(CATEGORY_WORDS).flat().join("|")})s?(?![a-z0-9])`, THING.source].join("|"), "g");
const FIRM = String.raw`(?:rias?|firms?|practices?|advis[eo]rs?|teams?|offices?|planners?|business(?:es)?|me|us)\b`;
/** A plain need: who it is for, what it must work with, or the everyday job it does. */
const NEED = new RegExp(
  [
    String.raw`\b(?:for|at) (?:[\w'’-]+ ){0,4}?${FIRM}`,
    String.raw`\b(?:we|i)(?:['’](?:re|m)| are| am) (?:an? )?(?:[\w-]+ ){0,3}?${FIRM}`,
    String.raw`\b(?:that |which |to |can )*(?:works?|integrates?|connects?|syncs?) with (?:my|our) (?:[\w-]+ )?(?:#|setup|stack)`,
    String.raw`\b(?:that |which |to |can )*(?:writes?|drafts?|takes?|reads?|makes?|creates?) (?:my |our |client |meeting )*(?:#|notes|emails|returns|posts)`,
  ].join("|"),
  "g",
);
const ENDS = String.raw`(?=\s*(?:[?.!,;:]|$|(?:for|to|in|on|and|or|if|when|right|now|today|available|out there|options?|picks?)\b|with #))`;
const ADJECTIVE = String.raw`(?:free|paid|overall|all-in-one|simple|easy|easiest|new|modern|good|great|meeting|client|advisor|advisory|financial|small|firm|rias?|\d+)`;
const PICKS = new RegExp(
  [
    String.raw`\b(?:best|top|good)(?:-rated)?(?: ${ADJECTIVE}| #)* #${ENDS}`,
    String.raw`\bbest(?: (?:one|option|choice|pick))?${ENDS}`,
    String.raw`\byou (?:recommend|suggest)\b|^\s*(?:recommend|suggest)\b|\brecommended #|\b(?:recommendations?|suggestions?)\b`,
    String.raw`\bshould (?:i|we|an?(?: \S+){1,3}) (?:use|buy|pick|choose|get|try|start with|switch to|consider${ENDS})(?!\w)`,
    String.raw`\b(?:which|what) (?:\S+ )?(?:#|one) to (?:use|buy|pick|choose|get|try|start with)\b`,
  ].join("|"),
);
/** What is left of "Any notetaker for a small firm?" once its topic and need are out. */
const FILLER = /\b(?:which|what|any|an?|the|is|are|there|do|you|have|cover|list|some|options?|picks?|choices|out|hi|please|i|we|need|want|looking|for|and|or|['’](?:s|re|m)|meeting|client|advisor|financial|small|free|new)\b|#|[^a-z0-9]/g;
const asksForPicks = (q: string) => {
  const plain = q.replace(KIND, "#").replace(/#(?:[\s-]*#)+/g, "#").replace(NEED, " ");
  return PICKS.test(plain) || plain.replace(FILLER, "") === "";
};
const COST = /\bcosts?\b|\bhow much\b|\bpric(?:e|es|ed|ing)\b|\bcheap|\bexpensive\b|\baffordabl|\bfree trials?\b|\$\d/;
const BEST = /\b(?:best|top|recommend\w*)\b(?! (?:prices?|deals?|value)\b)/;
/** "Best SOC 2 certified CRM": the published order says nothing about these, so it would read as a claim about the picks (L2, L18). */
const NOT_RANKED = /\b(?:compliant|compl(?:y|ies)|appro\w+|allowed|certified|soc ?2|iso ?27001|gdpr|hipaa|(?<!social )secur\w+|safe\w*|encrypt\w*|privacy|private|protect\w*|breach\w*|leak\w*|hack\w*|confidential\w*|trustworthy|train(?:s|ed|ing)? (?:\w+ ){0,3}(?:on|ai|data|models?)|avoid\w*|against|not|no|never|without)\b|n['’]t\b/;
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
export const pageOfCategory = (slug: string): Citation => ({ label: `${categoryBySlug[slug].name} on Best AI for Advisors`, url: `${SITE}/best/${slug}/` });

/** L14: a sentence with a "$" figure its pricing record lacks is left out, and "[...]" shows the gap. */
const reason = (tool: string, why: string) =>
  sentencesOf(plain(why))
    .map((s) => (pricesBacked(tool, s) ? s : "[...]"))
    .join(" ");

/**
 * BAFA's published ranking for a question that names no tool, or that it has none for that category.
 * Undefined when the question names no topic or does not ask for picks (a price or how-to question).
 */
export function rankingReply(question: string, opts: { setup?: Setup; own?: string[]; today?: Date } = {}): Reply | undefined {
  const start = performance.now();
  const q = question.toLowerCase();
  const asksCost = COST.test(q);
  const topic = topicOf(q);
  if (!topic || NOT_RANKED.test(q.replace(ASKER_NEGATION, " ")) || (asksCost && !BEST.test(q))) return undefined;
  if (!asksForPicks(q)) return undefined;

  const r = "category" in topic ? roundupForCategory(topic.category) : roundupBySlug[topic.roundup];
  if ("category" in topic && (!r || FREE.test(q))) return noRanking(topic.category, FREE.test(q), start);
  if (!r) throw new Error(`no published ranking for ${JSON.stringify(topic)}`);

  const page = pageOf(r);
  const picks = r.picks.slice(0, PICKS_SHOWN).map((p) => ({ ...p, t: toolBySlug[p.tool] }));
  const own = (opts.own ?? []).flatMap((slug) => toolBySlug[slug] ?? []);
  const setup = [...new Set([...own, ...Object.values(opts.setup ?? {}).flatMap((slug) => toolBySlug[slug] ?? [])])];
  const fromPage = (quote: string): Proof => ({ quote, recordId: `roundup:${r.slug}`, checked: r.updated.label, url: page.url });
  const shown = picks.map((p, i) => {
    const lines = setup.filter((s) => s !== p.t).flatMap((s) => bestLine(p.t, s));
    return {
      t: p.t,
      reason: fromPage(`${i + 1}. ${p.t.name}: ${reason(p.tool, p.why)}`),
      disclosure: p.disclosure ? [fromPage(p.disclosure)] : [],
      // One sentence can mention two of the advisor's tools.
      setupLines: lines.filter((l, j) => lines.findIndex((o) => o.quote === l.quote) === j),
    };
  });
  // A ranking page sentence can be about two picks: shown once, after the first.
  const said = new Set<string>();
  for (const s of shown) s.setupLines = s.setupLines.filter((l) => !said.has(l.quote) && said.add(l.quote));
  const unmentioned = setup.filter((s) => !picks.some((p) => p.t === s || bestLine(p.t, s).length > 0));
  const warnings = priceAge(
    shown.flatMap((s) => [s.reason, ...s.setupLines].map((p) => ({ tool: s.t, quote: p.quote }))),
    opts.today ?? new Date(),
  );
  const lead = [
    `BAFA's published ranking "${r.title}" (updated ${r.updated.label}) starts with ${list(picks.map((p) => p.t.name))}, in that order. The reasons are quoted as published.`,
    ...(r.picks.length > picks.length ? [`Its page has all ${r.picks.length} picks.`] : []),
    ...(own.length > 0 ? [`This ranking isn't specific to ${own.length === 2 ? own.map((t) => t.name).join(" and ") : list(own.map((t) => t.name))}.`] : []),
    ...(asksCost ? ["This order isn't by price."] : []),
    ...(unmentioned.length > 0 ? [`I didn't find a sentence about ${list(unmentioned.map((t) => t.name))} in BAFA's records of these picks. Ask the vendors.`] : []),
  ].join(" ");
  const citations = [page, ...shown.filter((s) => s.setupLines.length > 0).flatMap((s) => [toolPage(s.t), ...s.setupLines.flatMap(sourceOf)])];
  return {
    kind: "answer",
    lead,
    text: [
      lead,
      ...shown.flatMap((s) => [s.reason.quote, ...s.disclosure.map((d) => d.quote), ...s.setupLines.map((l) => quoted(l, s.t))]),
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

/** "@" is the tool named. "Does Addepar handle alternatives?" and "replace our CRM with Verlo" are not about replacing it. */
const REPLACES = /\b(?:replacements?|alternatives?|substitutes?) (?:for|to) (?:(?:my|our|the) )?@|@ (?:crm )?(?:replacements?|alternatives?)(?=\s*(?:$|[?.,!]|for\b))|\b(?:what|which)\b[^.?!]*\breplace (?:(?:my|our|the) )?@ (?:crm )?with\b|\breplacing (?:(?:my|our|the) )?@.*\b(?:(?:alternatives?|replacements?|substitutes?)\b(?! (?:to|for)\b)|what (?:should|would|could) (?:we|i|you) (?:use|pick|choose|buy|recommend|switch)\b)/;
/** Test round 2, item 3: "the best replacement for MoneyGuide" gets the published ranking for its kind, which compares nothing with it. */
export function replacementReply(q: string, tool: (typeof toolBySlug)[string], opts: { setup?: Setup; today?: Date }): Reply | undefined {
  if (!REPLACES.test(q) || COST.test(q) || NOT_RANKED.test(q.replace(ASKER_NEGATION, " "))) return undefined;
  const ranking = rankingReply(`best ${CATEGORY_WORDS[tool.category][0]}`, opts);
  if (!ranking || ranking.kind !== "answer") return ranking;
  const note = `This is the ranking for the kind of tool ${tool.name} is. It doesn't compare them with ${tool.name} or cover moving your data.${roundupForCategory(tool.category)?.picks.some((p) => p.tool === tool.slug) ? ` ${tool.name} is in this ranking too.` : ""}`;
  return { ...ranking, lead: `${ranking.lead} ${note}`, text: ranking.text.replace(ranking.lead, () => `${ranking.lead} ${note}`) };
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
