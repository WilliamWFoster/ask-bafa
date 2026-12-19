# Glossary

- **BAFA**: Best AI for Advisors, the directory at bestaiforadvisors.com.
- **Directory record**: one tool entry, pricing entry or published ranking from the site's data. The only source an answer may use.
- **Record ID**: how an answer names a record, e.g. `tool:wealthbox` or `pricing:wealthbox`. Code, not the model, turns IDs into links.
- **Snapshot**: a dated, read-only copy of the site's `tools.ts` and `pricing.ts` in `snapshot/`, taken from the site's `origin/main` by `npm run snapshot`.
- **Path A**: plain code answers (lookup plus templates). No model call.
- **Path B**: hybrid. Code first, the model only when code has no confident match. Not built yet.
- **Path C**: the model writes every answer from the retrieved records.
- **Generate**: the one seam for model calls. Tests pass a fake; `npm run eval:live` passes the real adapter.
- **Fallback**: the reply when the verifier blocks a path C answer: "could not check", with links to the tools' BAFA pages.
- **Unavailable**: the fixed reply when only the model could answer and it is switched off, fails, refuses or replies in the wrong shape: the tools' BAFA pages and /talk/ (L10). Code keeps answering everything else.
- **Ranking**: one of BAFA's published best-of pages, record ID `roundup:<slug>`. Path A quotes it, in its published order, when a category question names no tool (L7).
- **Setup**: the CRM, planning and portfolio tools an advisor picks in the "Your setup" panel (A2).
- **Not found**: the answer when the records do not cover the question. Never a guess.
- **Decline**: the fixed reply to investment, legal or compliance advice questions, checked before any tool lookup.
- **Verifier**: the code check on path C answers. What it blocks and its known limits are in `docs/ENGINEERING.md` (Hard rule).
- **Integration depth**: what an integration actually does in practice (which triggers, which direction, which limits), not only that two tools "integrate". Path C sends every named tool's records, so a two-tool question (Wealthbox and GRworks) reaches the model with both; code does not check depth claims yet.
- **Workflow block**: the optional `workflow` field on a site tool record listing what a tool automates, with stages and a checked date (e.g. GRworks' Wealthbox and Redtail triggers). In the snapshot since 2026-12-14; path C sends it to the model, path A does not use it.
- **Featured**: a paid or trial placement on the site. It must never change an answer, a ranking or a verdict.
