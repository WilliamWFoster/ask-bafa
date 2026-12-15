# Glossary

- **BAFA**: Best AI for Advisors, the directory at bestaiforadvisors.com.
- **Directory record**: one tool entry or one pricing entry from the site's data. The only source an answer may use.
- **Record ID**: how an answer names a record, e.g. `tool:wealthbox` or `pricing:wealthbox`. Code, not the model, turns IDs into links.
- **Snapshot**: a dated, read-only copy of the site's `tools.ts` and `pricing.ts` in `snapshot/`, taken from the site's `origin/main` by `npm run snapshot`.
- **Path A**: plain code answers (lookup plus templates). No model call.
- **Path B**: hybrid. Code first, the model only when code has no confident match. Not built yet.
- **Path C**: the model writes every answer from the retrieved records.
- **Generate**: the one seam for model calls. Tests pass a fake; `npm run eval:live` passes the real adapter.
- **Fallback**: when the model call fails, refuses or replies in the wrong shape, the answer comes from path A.
- **Not found**: the answer when the records do not cover the question. Never a guess.
- **Decline**: the fixed reply to investment, legal or compliance advice questions, checked before any tool lookup.
- **Verifier**: a code check that blocks tool names in the directory, "$" prices and record IDs not in a cited record, and falls back to links. Built for path C; capability claims are left to a later model grader.
- **Integration depth**: what an integration actually does in practice (which triggers, which direction, which limits), not only that two tools "integrate". Path C sends every named tool's records, so a two-tool question (Wealthbox and GRworks) reaches the model with both; code does not check depth claims yet.
- **Workflow block**: the optional `workflow` field on a site tool record listing what a tool automates, with stages and a checked date (e.g. GRworks' Wealthbox and Redtail triggers). In the snapshot since 2026-12-14; path C sends it to the model, path A does not use it.
- **Featured**: a paid or trial placement on the site. It must never change an answer, a ranking or a verdict.
