import type Anthropic from "@anthropic-ai/sdk";
import { REPLY_SCHEMA, type Generate } from "./answer";
import { MODEL_PRICE, pricesConfirmed } from "./prices";

/** The part of the Anthropic client this adapter uses, so tests can pass a fake. */
type MessagesClient = {
  messages: { create(params: Anthropic.MessageCreateParamsNonStreaming, options?: Anthropic.RequestOptions): Promise<Anthropic.Message> };
};

/**
 * The real `generate` adapter (S1, S2): claude-haiku-5-5 at effort low, about 1,000 reply tokens,
 * structured output in the REPLY_SCHEMA shape.
 * A refusal returns empty text, which answer() can't parse, so it gives the L10 "unavailable" reply.
 */
export function anthropicGenerate(client: MessagesClient): Generate {
  return async ({ system, user }) => {
    const message = await client.messages.create(
      {
        model: MODEL_PRICE.model,
        max_tokens: 1000,
        system,
        messages: [{ role: "user", content: user }],
        output_config: { effort: "low", format: { type: "json_schema", schema: REPLY_SCHEMA } },
      },
      // The cap sets one call's worst case aside, so the SDK's own retries would be billed uncounted.
      { maxRetries: 0, timeout: 20_000 },
    );
    const text =
      message.stop_reason === "refusal"
        ? ""
        : message.content.flatMap((block) => (block.type === "text" ? [block.text] : [])).join("");
    return { text, inputTokens: message.usage.input_tokens, outputTokens: message.usage.output_tokens, model: message.model };
  };
}

/**
 * What a server entry file passes to createHandler: the real adapter, or nothing (AI off, code answers
 * still work) until the prices are confirmed. The client is only made when it will be used.
 */
export function confirmedGenerate(client: () => MessagesClient, price?: Parameters<typeof pricesConfirmed>[0]): Generate | undefined {
  return pricesConfirmed(price) ? anthropicGenerate(client()) : undefined;
}
