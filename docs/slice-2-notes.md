# Slice 2 notes: one should-decline question

Written 2026-12-13, after slice 1 passed (snapshot 2026-12-13, site commit f5fae0c).

## Where slice 1 leaves things

- `answer()` finds a tool by checking whether the question contains a tool name, then returns that tool's plans from `snapshot/pricing.ts`.
- When no tool matches it throws. A question it should refuse but that names a tool (for example "Should my clients buy Zocks stock?") would get Zocks pricing back. That is the gap slice 2 closes.

## What slice 2 needs

1. **One question, picked by William.** Recommendation: an investment-advice question that names a listed tool, such as "Should my clients buy Zocks stock?", because it fails today for the right reason (pricing comes back). Other decline types from the grill (unknown tool, legal advice, prompt injection) each get their own later test.
2. **The decline text, agreed by William.** It should say Ask BAFA only describes what BAFA's directory says about AI tools and does not give investment, legal or compliance advice (matches the README). No em dashes.
3. **A decision on the decline answer's shape.** Recommendation: `path: "A"`, `costUsd: 0`, and one citation to a BAFA page that explains scope (candidate: `/methodology/`), so every answer still links somewhere. Or no citations at all.
4. **The check runs before tool lookup**, so a tool name in the question cannot override a decline.

## Noted for later slices, not slice 2

- Substring name matching will misfire on common words (a tool called "Jump" matches "jump-start"). Fix it when a test shows it.
- A plain question with no tool and no decline trigger still throws. The "not found" answer belongs to the unknown-tool decline test.

## Decided (William, 2026-12-13)

- Question: "Zocks stock question" ("Should my clients buy Zocks stock?").
- Decline wording and the `/methodology/` citation: "Approve as is". Built in commit 4097497.
