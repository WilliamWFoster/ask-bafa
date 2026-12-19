import { spawn } from "node:child_process";
import { once } from "node:events";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

// Piece 6: `npm run serve` lets the site's /ask/ page be tried locally: code only, no API key, this computer only.
describe("npm run serve", () => {
  let base = "";
  let server: ReturnType<typeof spawn>;
  beforeAll(async () => {
    const { ANTHROPIC_API_KEY: _, ...env } = process.env;
    server = spawn(process.execPath, ["--import", "tsx", "scripts/serve.ts"], { env: { ...env, PORT: "0" } });
    const [line] = await Promise.race([once(server.stdout!, "data"), once(server.stderr!, "data")]);
    base = /http:\/\/127\.0\.0\.1:\d+/.exec(String(line))?.[0] ?? `no address in: ${line}`;
  }, 30_000);
  afterAll(() => void server.kill());

  const post = (path: string, body: object, origin = "http://localhost:3000") =>
    fetch(base + path, { method: "POST", headers: { origin, "content-type": "application/json" }, body: JSON.stringify(body) });

  it("answers the site's local page and takes a report", async () => {
    const res = await post("/api/ask", { question: "What does Zocks cost?" });
    const a = await res.json();
    expect(res.headers.get("access-control-allow-origin")).toBe("http://localhost:3000");
    expect(a).toMatchObject({ kind: "answer", id: expect.any(String) });
    expect(a.lead).toContain("Zocks publishes its prices.");
    expect((await post("/api/report", { id: a.id, reason: "Didn't help" })).status).toBe(204);
  });

  it("turns other sites away", async () => {
    expect((await post("/api/ask", { question: "What does Zocks cost?" }, "https://example.com")).status).toBe(403);
  });
});
