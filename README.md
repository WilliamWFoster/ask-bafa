# Ask BAFA

A question-and-answer assistant for [Best AI for Advisors](https://bestaiforadvisors.com) that answers financial advisors' questions about AI tools using only BAFA's own directory data. Answers link to the directory records they came from.

Status: in development.

## What this repo will show

- **Code first, the model only where code cannot answer.** Built: code answers pricing questions (path A). Planned: code answers security and approval questions by quoting dated vendor records. The model only reads the question and combines several records. Everything goes through one `answer(question)` interface.
- **A citation verifier.** Built: it blocks tool names, "$" prices and record IDs that no cited record backs, and the answer falls back to links. Its known limits are listed in [docs/ENGINEERING.md](docs/ENGINEERING.md) (Hard rule); capability claims are not checked by code yet.
- **Privacy by default.** Planned: questions are scrubbed of emails, phone numbers and account-like numbers before they are stored or sent to a model. No IPs or cookies are stored.
- **A hard spend cap.** Planned: when the monthly budget is reached, the model path turns off and answers come from the code path.
- **Evals as tests.** Built: plain Vitest. Planned: test rounds where simulated advisor personas ask questions and a fresh grader agent checks each answer against the live vendor page. The owner grades every answer where a wrong one could cause compliance or client-data harm.

Results will be published here and on bestaiforadvisors.com/ask/how-we-test/.

## Not advice

Ask BAFA describes what BAFA's directory says about AI tools. It does not give investment, legal or compliance advice.

## License

MIT
