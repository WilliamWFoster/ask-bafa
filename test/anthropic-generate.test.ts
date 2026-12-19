import type Anthropic from "@anthropic-ai/sdk";
import { describe, expect, it } from "vitest";
import { answer } from "../src/answer";
import { anthropicGenerate } from "../src/anthropic-generate";

/** A fake client whose reply is typed as the SDK's own Message, so it can't drift from the real shape. */
function clientReturning(message: Anthropic.Message) {
  const sent: Anthropic.MessageCreateParamsNonStreaming[] = [];
  const options: unknown[] = [];
  return {
    sent,
    options,
    messages: {
      create: async (params: Anthropic.MessageCreateParamsNonStreaming, requestOptions?: Anthropic.RequestOptions) => {
        sent.push(params);
        options.push(requestOptions);
        return message;
      },
    },
  };
}

// A decline is an HTTP 200 with stop_reason "refusal" (Claude API reference cached November 3, 2026).
const refusal: Anthropic.Message = {
  id: "msg_fake",
  type: "message",
  role: "assistant",
  model: "claude-haiku-5-5",
  content: [],
  stop_reason: "refusal",
  stop_details: null,
  stop_sequence: null,
  container: null,
  diagnostics: null,
  usage: {
    input_tokens: 600,
    output_tokens: 0,
    cache_creation: null,
    cache_creation_input_tokens: null,
    cache_read_input_tokens: null,
    inference_geo: null,
    output_tokens_details: null,
    server_tool_use: null,
    service_tier: "standard",
    speed: null,
  },
};

describe("anthropicGenerate: the real adapter", () => {
  it("gives the unavailable reply when the model refuses", async () => {
    const client = clientReturning(refusal);

    const result = await answer("Is Zocks right for a small firm?", { generate: anthropicGenerate(client) });

    expect(result.path).toBe("A");
    expect(result.kind).toBe("unavailable");
    expect(result.text).toContain("I can't put a combined answer together right now.");
    expect(result.costUsd).toBeGreaterThan(0);
  });

  // L12: the log stores the model the API reports and flags a mismatch with the pinned ID.
  it("returns the model the API reports, not the one asked for", async () => {
    const reply = await anthropicGenerate(clientReturning({ ...refusal, model: "claude-haiku-5-5-other" }))({ system: "s", user: "u" });

    expect(reply.model).toBe("claude-haiku-5-5-other");
  });

  // Settings from S2: model, effort low set explicitly (the model default is medium),
  // a reply limit of about 1,000 tokens, and structured output with the reply schema.
  it("asks claude-haiku-5-5 at effort low for a structured reply of up to 1,000 tokens", async () => {
    const client = clientReturning(refusal);

    await anthropicGenerate(client)({ system: "s", user: "u" });

    const params = client.sent[0];
    expect(params.model).toBe("claude-haiku-5-5");
    expect(params.max_tokens).toBe(1000);
    expect(params.output_config?.effort).toBe("low");
    expect(params.output_config?.format).toMatchObject({
      type: "json_schema",
      // A3 (second review fix 6, William, Dec 16, 2026): the model can raise the needs-context flag.
      schema: { required: ["answer", "recordIds", "notFound", "needsContext"] },
    });
  });

  // The cap sets one call's worst case aside, so a hidden retry would be paid for but never counted.
  it("sends each question once, with a 20-second limit", async () => {
    const client = clientReturning(refusal);

    await anthropicGenerate(client)({ system: "s", user: "u" });

    expect(client.options).toEqual([{ maxRetries: 0, timeout: 20_000 }]);
  });

  // Haiku 5.5 thinks by default, so a normal reply can hold a thinking block before the JSON text.
  it("answers on path C from the text block of a normal reply, ignoring thinking", async () => {
    const client = clientReturning({
      ...refusal,
      stop_reason: "end_turn",
      content: [
        { type: "thinking", thinking: "The tool record has bestFor.", signature: "sig" },
        {
          type: "text",
          citations: null,
          text: '{"answer":"Zocks is best for firms that want deep CRM integrations.","recordIds":["tool:zocks"],"notFound":false}',
        },
      ],
      usage: { ...refusal.usage, output_tokens: 40 },
    });

    const result = await answer("What is Zocks best for?", { generate: anthropicGenerate(client) });

    expect(result.path).toBe("C");
    expect(result.text).toBe("Zocks is best for firms that want deep CRM integrations.");
    expect(result.citations).toEqual([expect.objectContaining({ url: "https://bestaiforadvisors.com/pricing/zocks/" })]);
  });
});
