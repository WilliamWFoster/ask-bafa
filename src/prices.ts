// Model prices used for costUsd (S4). One dated place, so a price change is one edit.
// Checked against a cached copy of the Claude API reference (November 3, 2026), not the live page.
// William confirms these on the live pricing page before the first live run, then sets checkedOn to his date
// and checkedFrom to "live pricing page". Until then, npm run eval:live refuses to run.
export const MODEL_PRICE = {
  model: "claude-haiku-5-5",
  /** USD per million input tokens, for prompts of 100K tokens or fewer. */
  inputUsdPerMTok: 0.1,
  /** USD per million output tokens (thinking is billed as output and already in output_tokens). */
  outputUsdPerMTok: 0.5,
  source: "https://platform.claude.com/docs/en/about-claude/pricing",
  checkedOn: "2026-11-03",
  checkedFrom: "cached reference, not yet the live page",
} as const;

export function costUsd(inputTokens: number, outputTokens: number): number {
  return (inputTokens * MODEL_PRICE.inputUsdPerMTok + outputTokens * MODEL_PRICE.outputUsdPerMTok) / 1_000_000;
}
