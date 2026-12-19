# Piece 3: decisions before code (yes/no)

APPROVED: William, Dec 17, 2026: "Yes, all 12".
Facts below were checked on the 2026-12-17 snapshot (verified: tsx probe), unless marked.

## Order of the slices
1. **Build order: routing eval set → quote search → compliance reply (L2) → `npm run ask`.** The eval set comes first because it is small, and the quote search reuses the routing.
   Replaces: nothing (the handoff named the parts, not their order).

## Routing eval set (the 8 non-price questions that still get prices)
2. **The 8 become one test table that must end green**: each question gets "not found" with no "$", like `test/non-price-question.test.ts`. Fix the price-question rule until all 8 pass, and keep the 23 existing rows green.
   Replaces: "an eval set" as a list we only report on. If you want them only reported (allowed to stay red), say no.

## Quote search (L18, L19: Tier 1, #6 security and #4 human approval)
3. **Search only the tool's own sentences in BAFA's record**: `details`, `oneLine` and pricing `highlights`. Leave out `considerations` and `notes`.
   Why: those two hold BAFA's advice to advisors, not what the vendor says. Example: ChatGPT's "Advisors should confirm which plan their firm approves..." would otherwise be quoted as a vendor approval claim.
   Replaces: searching the whole record.
4. **The quote is BAFA's sentence, labeled honestly.** The records are mostly BAFA's summaries ("Bloks says it is SOC 2 Type II certified"), not the vendor's own words. So the proof reads "From BAFA's record of Bloks, checked <date>", and it never says "the vendor's words".
   Replaces: L19's "quoted vendor sentence", which the records can't fully back.
5. **Fixed word lists, in code, with a test for each:**
   - Security: SOC 2, ISO 27001, encrypt, PIPEDA, GDPR, data residency, trains/training on client data.
   - Approval: approve, approval, review before, confirmation, human in the loop.
   - A search with no match says "BAFA's record of X doesn't mention ... Ask X directly", never "no".
     Changed Dec 19, 2026 (review 2 fix 3): it now says "I didn't find a sentence about ... in BAFA's record of X", because the word search can miss a sentence.
   Replaces: nothing.
6. **Cut "approv*" false positives with a short list of the false phrases, kept in a test.** Today 36 tools match the approval words, including "which plan their firm approves" (ChatGPT) and "simplify approval" (Copilot); question 3 removes the first.
   Replaces: nothing.

## Compliance reply and verifier rule (L2)
7. **The L2 trigger words go to the code path only, even when a model is passed:** compliant, compliance, SEC, FINRA, Reg S-P, approved, allowed, audit. The reply uses the L2 template, then the security quote search, then links to /ai-tool-checklist/ and the tool's page.
   Watch: "compliance" is also a category word ("compliance software"). A question with no tool named keeps today's category reply.
8. **Verifier word rule: on path C, block "compliant", "SEC-approved" and "FINRA-approved" outside quotes.** Same fallback as other blocks.
9. **Quote search order: security first, then approval.** This is the default until your hands-on step below.

## `npm run ask`
10. **`npm run ask "question"` prints the four parts on the code path only (no API key, no cost).** A `--ai` flag for the model path can come later, with a cost estimate first.
   Replaces: nothing.

## Open questions carried in (answer now, or say "later")
11. **Two-tool questions** ("Does Zocks work with Redtail, and what does it cost?" quotes Redtail). Recommendation: leave as is for piece 3, and revisit with the A2 "do my tools connect?" check in piece 4.
12. **Side notes** (Altruist fee schedule, pricing notes, /plans called "website"). Recommendation: later. None of them blocks piece 3.

## Your hands-on step (L2)
At your RIA, who signs off on a new tool, and what do they ask for first: the SOC 2 report, or how the tool handles approvals before it writes to the CRM? Your answer sets the order in question 9.
