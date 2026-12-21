# HTTP contract

How the website's /ask/ page talks to Ask BAFA. The code is `src/server.ts`; the tests are `test/server.test.ts`.

Try it locally: `npm run serve` starts `http://127.0.0.1:8787` (set `PORT` to change it). It gives code answers only, needs no API key, keeps its log in memory, and accepts pages from `http://localhost:3000` and `http://127.0.0.1:3000`.

Both routes take a JSON `POST` with `content-type: application/json`. The server only answers pages on its allow-list of origins. Send no cookies or credentials.

## POST /api/ask

Request:

```json
{ "question": "What does Jump cost?", "setup": { "crm": "wealthbox", "planning": "rightcapital" } }
```

- `question`: required, 1 to 500 characters. Every question stands alone (no chat history).
- `setup`: optional. Tool slugs from the "Your setup" panel under `crm`, `planning` and `portfolio`. Leave a key out for "Not listed / none". `crm` takes a tool from the CRM category, `planning` from `financial-planning` and `portfolio` from `portfolio-analytics`; anything else is ignored.

A `200` reply is always an answer to show, whatever its `kind`:

| Field | What it is |
|---|---|
| `id` | Send it back in a report. `null` means there is nothing to report on: hide the Report button. |
| `kind` | `answer`, `not found`, `needs context`, `declined`, `unavailable` (only the AI could answer, and it can't right now; see below), `rate limited` or `paused`. |
| `lead` | The straight answer, one friendly sentence. Show it first. |
| `proof` | Quotes: `quote`, `recordId`, `checked` (a date to show with the quote) and `url`. `tool` is there only when the reply covers more than one tool: show that name beside the quote. Can be empty. |
| `links` | BAFA pages: `label` and `url`. Can be empty. |
| `next` | Follow-up buttons: show `label`, ask `question`. Can be empty. |
| `warnings` | Notes about the age of the data. Show every one. |
| `disclosures` | Disclosure sentences for the tools cited. Show every one under the answer. |
| `citations` | Every source link, for a page that shows `text` instead of the parts. |
| `text` | The whole answer as one block. Show this or the parts, not both. |

`unavailable` covers the AI being switched off or over its limit, a failed or refused AI call, and a question that may hold a private detail the server could not be sure it removed (that question never goes to the AI). The reply is the same in every case, so don't tell the visitor which one it was.

All text is plain text, not HTML. Put it on the page as text.

A real reply to "What does Jump cost?" (December 19, 2026 snapshot):

```json
{
  "id": "9d28523d-12ef-4fb2-8b38-5dc442615b72",
  "kind": "answer",
  "text": "Jump pricing, from Jump's pricing page as checked on December 17, 2026: Meet (core plan): $100/advisor/month billed annually, or $120 billed monthly (AI notetaker, prep, follow-ups, CRM sync); Onboard (add-on): $50/advisor/month billed annually, or $60 billed monthly (AI-assisted account opening, document intake, form completion); Grow (add-on): $50/advisor/month billed annually, or $60 billed monthly.",
  "lead": "Reading \"Jump\" as Jump, from BAFA's meeting notes list. Jump publishes its prices. Here they are as BAFA last checked them.",
  "proof": [
    {
      "quote": "Meet (core plan): $100/advisor/month billed annually, or $120 billed monthly",
      "recordId": "pricing:jump",
      "checked": "December 17, 2026",
      "url": "https://jump.ai/pricing"
    },
    {
      "quote": "Onboard (add-on): $50/advisor/month billed annually, or $60 billed monthly",
      "recordId": "pricing:jump",
      "checked": "December 17, 2026",
      "url": "https://jump.ai/pricing"
    },
    {
      "quote": "Grow (add-on): $50/advisor/month billed annually, or $60 billed monthly",
      "recordId": "pricing:jump",
      "checked": "December 17, 2026",
      "url": "https://jump.ai/pricing"
    }
  ],
  "links": [
    {
      "label": "Jump on Best AI for Advisors",
      "url": "https://bestaiforadvisors.com/tools/jump/"
    }
  ],
  "next": [
    {
      "label": "What is Jump best for?",
      "question": "What is Jump best for?"
    },
    {
      "label": "What does Zocks cost?",
      "question": "What does Zocks cost?"
    }
  ],
  "warnings": [],
  "citations": [
    {
      "label": "Jump on Best AI for Advisors",
      "url": "https://bestaiforadvisors.com/tools/jump/"
    },
    {
      "label": "Jump's pricing page",
      "url": "https://jump.ai/pricing"
    }
  ],
  "disclosures": []
}
```

## POST /api/report

```json
{ "id": "the answer's id", "reason": "Out of date" }
```

`reason` is exactly one of `Wrong or misleading`, `Out of date`, `Didn't help`. Send no other text.

The reply is `204` with no body. It does not mean the report was saved. These also get `204` and are dropped: an unknown id or reason, a visitor's reports past 10 a minute, and any report while the log store is down. So thank the visitor without claiming more.

## GET /api/rollup (daily job, not for pages)

Keeps the question log to 90 days (spec Q4) on days with no questions. Entries older than 90 days become weekly totals and are deleted, as one step.

- Exists only when the server is given `rollUpSecret`; without one it is a `404`.
- Call it once a day from a scheduled job with the header `Authorization: Bearer <secret>`. Make the secret at least 32 random bytes and keep it in the host's secret settings, never in the repo.
- `204`: rolled up, or already rolled up today. `401`: missing or wrong secret, nothing done. `405`: not a GET. `503`: the store was down or slow; the job should retry later.
- Not set up yet: the job, the secret and the store come at the online store step, which needs William's yes. Until the job runs daily, don't promise a flat "90 days" on the privacy page.

## Errors

Anything else has the shape `{ "error": "a plain sentence" }`, safe to show.

| Status | When |
|---|---|
| 400 | Not JSON, or the question is missing, blank or too long |
| 403 | The page's origin is not on the allow-list (no CORS header, so the browser reports a network error) |
| 404, 405 | Wrong path, or not a POST |
| 413 | The body is over 5,000 characters |
| 500 | Something failed on our side |

Asking too fast is not an error: it is a `200` with kind `rate limited`. Each visitor gets 10 questions a minute.
