// READ-ONLY SNAPSHOT of bestaiforadvisors src/editorial/types.ts at origin/main ade8cac, taken 2026-12-22.
// Do not edit. Re-run `npm run snapshot` to refresh.

// Shared editorial block/schema types.
// In body text, [[tool-slug]] links to a tool page, {{category-slug}} to a category
// page, [label](/path/ or https://...) is a link and **text** is bold. Every
// number in a blog post cites a source in `sources`.

export type Block =
  | { type: "p"; text: string }
  | { type: "h3"; text: string }
  | { type: "ul" | "ol"; items: string[] }
  | { type: "table"; caption?: string; head: string[]; rows: string[][] }
  | { type: "callout"; text: string }
  | { type: "cta" } // inline newsletter signup
  | { type: "demo"; tools: string[]; text?: string }; // "Get a demo" buttons linking to each tool's demo form

export type Post = {
  slug: string;
  title: string; // H1
  seoTitle: string; // <title>, kept under ~60 characters
  description: string; // meta description, ~140-160 characters
  datePublished: string;
  dateModified: string;
  section: string;
  tags: string[];
  shortAnswer: string;
  takeaways: string[];
  sections: { h2: string; id: string; blocks: Block[] }[];
  faq: { q: string; a: string }[];
  sources: { label: string; url: string }[];
  tools: string[]; // tools covered (internal links + "tools mentioned" table)
  related: { label: string; href: string }[]; // compare/guide pages to link
  // Optional header + social (OG) image in /public, made in the brand style. Falls back to /og.png.
  image?: { src: string; alt: string; width: number; height: number };
  verifiedLabel?: string; // date vendor details were checked for this post; defaults to site.lastVerifiedLabel
  pricesVerifiedLabel?: string; // set when the prices were re-checked later than the other vendor details
};

export type Guide = {
  slug: string;
  title: string;
  /** Optional shorter <title> (about 60 characters); defaults to title. */
  seoTitle?: string;
  description: string;
  shortAnswer: string;
  /** Real date the facts on this guide were re-checked; drives the visible date, dateModified and sitemap lastmod. */
  updated?: { iso: string; label: string };
  /** Optional answer-first, self-contained fact bullets shown under the short answer. */
  takeaways?: string[];
  sections: { h2: string; paras: string[]; blocks?: Block[] }[];
  faq: { q: string; a: string }[];
  tools: string[];
  /** External sources cited in the copy, listed at the end of the page. */
  sources?: { label: string; url: string }[];
  /** Optional freshness note shown after "Updated {updated.label}." instead of the prices sentence, when not every fact was checked on that date. */
  checkedNote?: string;
};
