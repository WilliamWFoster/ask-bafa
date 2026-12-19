// npm run eval:live: one real model call, run by William in his own terminal, never in CI.
// It asks the S3 question through the real adapter and records the reply as the test fixture.
// The Anthropic SDK reads ANTHROPIC_API_KEY from the environment. This script never prints it.
// Cost: one Haiku call, well under one cent.
import { readFileSync, writeFileSync } from "node:fs";
import Anthropic from "@anthropic-ai/sdk";
import { answer, type Generate } from "../src/answer";
import { anthropicGenerate } from "../src/anthropic-generate";
import { MODEL_PRICE } from "../src/prices";

const fixturePath = new URL("../test/fixtures/zocks-best-for.json", import.meta.url);
const fixture = JSON.parse(readFileSync(fixturePath, "utf8"));

// S4: William confirms prices on the live pricing page before the first live run.
const CACHED_CHECK_DATE = "2026-11-03";
if (MODEL_PRICE.checkedFrom.includes("cached") || MODEL_PRICE.checkedOn === CACHED_CHECK_DATE) {
  console.error(
    `Prices in src/prices.ts come from a cached reference (${MODEL_PRICE.checkedOn}). ` +
      `Check them at ${MODEL_PRICE.source}, then set checkedOn to your date and checkedFrom to "live pricing page". Nothing was called.`,
  );
  process.exit(1);
}
if (!process.env.ANTHROPIC_API_KEY) {
  console.error("ANTHROPIC_API_KEY is not set in this terminal. Nothing was called.");
  process.exit(1);
}

const live = anthropicGenerate(new Anthropic());
let reply: Awaited<ReturnType<Generate>> | undefined;
let failure: string | undefined; // status and message only, never request headers or the key
const recording: Generate = async (prompt) => {
  try {
    return (reply = await live(prompt));
  } catch (err) {
    const e = err as { status?: number; message?: string };
    failure = `${e.status ?? "no HTTP status"}: ${e.message ?? String(err)}`;
    throw err;
  }
};

const result = await answer(fixture.question, { generate: recording });
console.log(JSON.stringify(result, null, 2));

// answer() hides why the model gave nothing, so name the cause here. The fixture is not changed.
if (failure) {
  console.error(`The model call failed (${failure}). Check the key, the model name and the network.`);
  process.exit(1);
}
if (!reply || reply.text === "") {
  console.error('The model refused (empty reply), so the user gets the "unavailable" reply (L10).');
  process.exit(1);
}
if (result.path !== "C") {
  console.error('The model reply did not match the reply schema, so the user gets the "unavailable" reply (L10).');
  process.exit(1);
}

const today = new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD, local time
writeFileSync(
  fixturePath,
  JSON.stringify(
    { status: "recorded", question: fixture.question, model: MODEL_PRICE.model, recordedOn: today, reply },
    null,
    2,
  ) + "\n",
);
console.log(`Recorded the reply in test/fixtures/zocks-best-for.json (${today}). Now run: npm test`);
