# Ask BAFA

A question-and-answer assistant for [Best AI for Advisors](https://bestaiforadvisors.com) that answers financial advisors' questions about AI tools using only BAFA's own directory data. Every answer links to the BAFA page it came from.

Status: in development (started December 13, 2026). Target launch: December 31, 2026.

## What this repo will show

- **Three designs on one frozen test set.** A: plain code (search plus answer templates). C: a model writes every answer from retrieved records. B: hybrid, code first and the model only when code finds no confident match. All three plug into the same `answer(question)` interface and are scored on the same 40 frozen questions. The winner ships, on accuracy, cost and latency.
- **A citation verifier.** Any tool, price or claim that is not in the retrieved records is blocked, and the answer falls back to links.
- **Privacy by default.** Questions are scrubbed of emails, phone numbers and account-like numbers before they are stored or sent to a model. No IPs or cookies are stored.
- **A hard spend cap.** When the monthly budget is reached, the model path turns off and answers come from the code path.
- **Evals as tests.** Plain Vitest. 40 frozen questions are scored only, never tuned on; a separate 20-question set is used for tuning. A model grader is checked against human labels.

Results will be published here and on bestaiforadvisors.com/ask/how-we-test/.

## Not advice

Ask BAFA describes what BAFA's directory says about AI tools. It does not give investment, legal or compliance advice.

## License

MIT
