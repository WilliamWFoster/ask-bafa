// READ-ONLY SNAPSHOT of bestaiforadvisors src/data/roundups/types.ts at origin/main c8b6117, taken 2026-12-17.
// Do not edit. Re-run `npm run snapshot` to refresh.

// Shape of an in-depth "best AI for ..." roundup.
// Roundups render on an existing host page (a /best/<category>/ page or a
// /best-ai-tools-for/<segment>/ page) or, when no host exists, on their own
// standalone page under /best/. Tool facts come only from src/data/tools.ts and
// src/data/pricing.ts; prices are never typed here (the pricing snapshot reads
// pricing.ts at render time).
import type { Block } from "@/editorial/types";

export type RoundupHost =
  | { kind: "category"; slug: string }
  | { kind: "segment"; slug: string }
  | { kind: "standalone"; path: string };

export type RoundupCriterion = {
  /** Stable key used in each pick's `criteria` record. */
  key: string;
  /** Short column label for the criteria table. */
  label: string;
  /** The question we asked of every tool. */
  question: string;
  /** Why the criterion matters to an advisory firm. */
  why: string;
};

export type RoundupPick = {
  /** Slug that exists in src/data/tools.ts. */
  tool: string;
  /** Short "Best for ..." label specific to this roundup. */
  bestFor: string;
  /** 2-4 sentences grounded in tools.ts details and pricing.ts highlights. */
  why: string;
  /** Criterion key -> short factual cell. */
  criteria: Record<string, string>;
  /** From pricing.ts considerations/skipIf or tools.ts details; never invented. */
  watchOut: string;
  /** Optional short label on the pick card, e.g. "Top pick for all-in-one compliance". */
  badge?: string;
  /** Optional relationship or other disclosure shown with this pick. */
  disclosure?: string;
  /** Data fields that back this pick, e.g. "tools.jump.details", "pricing.jump.highlights[1]". */
  sourceFields: string[];
};

export type Roundup = {
  slug: string;
  topic: string;
  host: RoundupHost;
  /** Standalone: H1 and <title>. Hosted: label on the /best/ hub card (the host keeps its own H1/title). */
  title: string;
  /** Standalone: meta description (~150 chars). Hosted: one-line description on the /best/ hub card. */
  description: string;
  updated: { iso: string; label: string };
  /** 2-3 sentences naming the top picks and who each is for. */
  shortAnswer: string;
  /** Optional answer-first bullets shown right under the short answer. */
  takeaways?: string[];
  /** Optional topic sections (tables, lists, callouts) rendered after the picks, e.g. CRM sync or recordkeeping. */
  sections?: { id: string; h2: string; blocks: Block[] }[];
  /** 1-3 short paragraphs. */
  intro: string[];
  /** How we chose: sources, what we did not do, how sponsorship is kept separate. */
  methodology: string[];
  /** 4-6 topic-specific criteria. */
  criteria: RoundupCriterion[];
  /** 4-8 picks in editorial order (explained in methodology). */
  picks: RoundupPick[];
  /** "If you need X, start with Y" rows (5-8). `tool` must exist in src/data/tools.ts. */
  pickByNeed: { need: string; tool: string; note?: string }[];
  /** 5-8 questions that don't repeat the host page's FAQ. */
  faq: { q: string; a: string }[];
  /** 6-12 internal links (real routes only). */
  related: { label: string; href: string }[];
  /** Regulator or vendor pages cited in the copy. */
  externalSources?: { label: string; url: string }[];
};
