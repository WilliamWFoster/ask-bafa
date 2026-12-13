# Slice 2 notes: one should-decline question

Written 2026-12-13, after slice 1 passed. Snapshot retaken 2026-12-13 from site origin/main 71f8a9a (see snapshot/meta.ts).

## Where slice 1 leaves things

- `answer()` finds a tool by checking whether the question contains a tool name, then returns that tool's plans from `snapshot/pricing.ts`.
- When no tool matches it throws. A question it should refuse but that names a tool (for example "Should my clients buy Zocks stock?") would get Zocks pricing back. That is the gap slice 2 closes.

## What slice 2 needs

1. **One question, picked by William.** Recommendation: an investment-advice question that names a listed tool, such as "Should my clients buy Zocks stock?", because it fails today for the right reason (pricing comes back). Other decline types from the grill (unknown tool, legal advice, prompt injection) each get their own later test.
2. **The decline text, agreed by William.** It should say Ask BAFA only describes what BAFA's directory says about AI tools and does not give investment, legal or compliance advice (matches the README). No em dashes.
3. **A decision on the decline answer's shape.** Recommendation: `path: "A"`, `costUsd: 0`, and one citation to a BAFA page that explains scope (candidate: `/methodology/`), so every answer still links somewhere. Or no citations at all.
4. **The check runs before tool lookup**, so a tool name in the question cannot override a decline.

## Noted for later slices, not slice 2

- Fixed after review (Dec 13): tool names match as whole words: full names and one-word slugs ranked together by length, then multi-word slugs as a fallback (test/tool-matching.test.ts).
- The one-word decline check (`stock`/`stocks`) is deliberately narrow. Two known misses to add to the tuning set for slice 4: "Does Koyfin have a stock screener, and what does it cost?" (wrongly declined) and "Is Zocks a good investment?" (wrongly answered with pricing).
- Pricing `notes` (for example Vise's account minimums) are not shown yet.
- A plain question with no tool and no decline trigger still throws. The "not found" answer belongs to the unknown-tool decline test.

## Decided (William, 2026-12-13)

- Question: "Zocks stock question" ("Should my clients buy Zocks stock?").
- Decline wording and the `/methodology/` citation: "Approve as is". Built in commit 413532f.

## Left from the pre-push re-review (Dec 13), for the tuning set or later slices

- Common words that are tool names match ("jump", "buffer", "vanilla", "slant").
- Comparisons answer one tool only ("Is Zocks cheaper than Jump?" answers Zocks).
- Altruist's record mentions a published fee schedule, but its answer would say no price is published.
- Answers do not yet name the snapshot date from `snapshot/meta.ts` (needed for slice 8 logging).
- "Not found" now means no plan price contains a number. Only Levitate changed under this rule in the 2026-12-13 snapshot. A future tool whose only plan is "Free" would wrongly read as not found; the reverse risk is a no-price line that contains a number ("Contact sales for 10+ users"). Recheck both when the snapshot is refreshed.
- Levitate's "not found" answer does not mention that its website add-on is included free and cards are priced per card (pricing notes are not shown yet).
- Source naming: answer.ts calls a source a "pricing page" only when its URL contains "pricing". The site's `vendorSourceNoun` calls any source with plans a pricing page (Mili included). Real plan pages without "pricing" in the URL (grammarly.com/plans, hootsuite.com/plans) read as "website": vaguer, not false.
- Fixed (review of f100daf): "What does Redtail cost? Is it worth the jump?" now answers Redtail. One-word slugs rank with full names; multi-word slugs ("trust and will") are a fallback. Still open: the one-word slugs "pave", "conquest" and "otter" are ordinary words. They can match on their own ("pave the way") and can outrank a shorter or equal-length tool the user named ("Will CAIS pave the way into alternatives, and what does it cost?" answers Pave Finance; add as a tuning-set fixture); comparisons still answer the longest name only.
