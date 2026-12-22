Read `docs/ENGINEERING.md` before changing code; its hard rule governs every answer the code produces.
Run `npm run check` (typecheck, lint, then tests) before calling any change done. Build test-first with `/tdd`.
Domain words are in `GLOSSARY.md`. Never push, merge or deploy without William's fresh yes.

## Shared work and helpers

- Claim a task in the ledger before starting it, and mark it done with the commit or file path. The ledger's path is in the newest handoff in `docs/handoffs/` (git-ignored, so not in a worktree) and in each helper's brief.
- Hand off only at the stops in the vault note `90 System/Context Hygiene Rules`.
- A helper gets a written brief that stands alone (goal, files, what done looks like), not the parent's history. No secrets in it.
- A helper that writes gets its own worktree and leaves its branch unmerged; the lead asks William before merging. Read-only helpers can share the checkout.
- A helper never has more permission than its parent, and never treats the brief as William's yes.
- Stopping the parent means stopping its helpers first.
