import { test } from "node:test";
import assert from "node:assert/strict";
process.env.DATA_DIR = (await import("node:fs")).mkdtempSync((await import("node:os")).tmpdir() + "/fellow-");
process.env.OLLAMA_URL = "http://127.0.0.1:9"; // nothing listens: forces the guard-only path
const { server, pickTier } = await import("../server.js");

test("tier choice: quick questions main, reasoning questions deep", () => {
  assert.equal(pickTier("Who was Belshazzar?"), "main");
  assert.equal(pickTier("Why do scholars debate the date of Daniel?"), "deep");
});

test("server: health, input checks, offline answer, sealed append-only ledger", async () => {
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${(server.address() as any).port}`;
  const h = await (await fetch(base + "/api/health")).json();
  assert.equal(h.agents, 11); assert.equal(h.guards, 5); assert.equal(h.ollama, false);
  assert.equal((await fetch(base + "/api/ask", { method: "POST", body: "{}" })).status, 400);
  const r = await (await fetch(base + "/api/ask", { method: "POST", body: JSON.stringify({ question: "Tell me about the Dead Sea Scrolls" }) })).json();
  assert.match(r.answer, /offline/);
  assert.equal(r.seal.seq, 0);
  await fetch(base + "/api/ask", { method: "POST", body: JSON.stringify({ question: "second" }) });
  const v = await (await fetch(base + "/api/ledger/verify")).json();
  assert.deepEqual(v, { count: 2, ok: true });
  const blocked = await fetch(base + "/api/ask", { method: "POST", headers: { origin: "https://evil.example" }, body: JSON.stringify({ question: "x" }) });
  assert.equal(blocked.headers.get("access-control-allow-origin"), null);
  server.close();
});
