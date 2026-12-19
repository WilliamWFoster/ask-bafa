// npm run serve: Ask BAFA on this computer only, so the site's /ask/ page can be tried on localhost:3000.
// Code answers only. No model is passed and no key is read, so it costs nothing. The log is in memory and ends with the process.
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { Readable } from "node:stream";
import { createHandler } from "../src/server";
import { memoryStore } from "../src/store";

const handle = createHandler({ store: memoryStore().store, origins: ["http://localhost:3000", "http://127.0.0.1:3000"] });

const server = createServer(async (req, res) => {
  try {
    const hasBody = req.method !== "GET" && req.method !== "HEAD";
    const request = new Request(new URL(req.url ?? "/", "http://127.0.0.1"), {
      method: req.method,
      headers: Object.entries(req.headers).flatMap(([k, v]) => (typeof v === "string" ? [[k, v] as [string, string]] : [])),
      ...(hasBody && { body: Readable.toWeb(req) as ReadableStream, duplex: "half" }),
    } as RequestInit);
    const response = await handle(request, req.socket.remoteAddress ?? "");
    res.writeHead(response.status, Object.fromEntries(response.headers)).end(await response.text());
  } catch {
    res.writeHead(400).end();
  }
});

server.listen(Number(process.env.PORT ?? 8787), "127.0.0.1", () => {
  console.log(`Ask BAFA (code answers only) is at http://127.0.0.1:${(server.address() as AddressInfo).port}/api/ask. Press Ctrl+C to stop.`);
});
