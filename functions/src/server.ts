// Sovereign fellowship server: runs on this Mac, uses local Ollama models,
// keeps the Notary ledger and the daily meter in a local SQLite file.
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { DatabaseSync } from "node:sqlite";
import { createHash } from "node:crypto";
import { mkdirSync, existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join, extname, resolve } from "node:path";
import { runTurn, AGENTS, GUARDS, type Generate, type Turn } from "./fellowship.js";
import { LIBRARY } from "./guards/citation.js";
import { LIMITS, checkInput, dayKey } from "./guards/budget.js";
import { makeSeal, verifyChain, type Seal } from "./guards/notary.js";
import { gatherScripture, passageContext, evidenceFor, evidenceContext } from "./sources.js";

const PORT = Number(process.env.PORT ?? 8790);
const OLLAMA = process.env.OLLAMA_URL ?? "http://127.0.0.1:11434";
export const TIERS = {
  main: process.env.MODEL_MAIN ?? "xoras-golden:latest",
  deep: process.env.MODEL_DEEP ?? "qwen2.5-coder:14b",
  fallback: process.env.MODEL_FALLBACK ?? "llama3.2:1b",
};
const ORIGINS = (process.env.ALLOWED_ORIGINS ?? "https://biblical-research-and-apologia.web.app,https://biblical-research-and-apologia.firebaseapp.com,http://localhost:4173,http://localhost:5173,http://127.0.0.1:8790,http://localhost:8790,capacitor://localhost,http://localhost").split(",");
const STATIC_DIR = process.env.STATIC_DIR ? resolve(process.env.STATIC_DIR) : null;
const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
};

// ---------------------------------------------------------------- storage
const dir = process.env.DATA_DIR ?? join(homedir(), ".bible-truth-fellowship");
mkdirSync(dir, { recursive: true });
const db = new DatabaseSync(join(dir, "fellowship.db"));
db.exec(`CREATE TABLE IF NOT EXISTS ledger (seq INTEGER PRIMARY KEY, seal TEXT NOT NULL, payload TEXT NOT NULL);
         CREATE TABLE IF NOT EXISTS meter (day TEXT, client TEXT, n INTEGER, PRIMARY KEY (day, client));
         CREATE TRIGGER IF NOT EXISTS ledger_no_update BEFORE UPDATE ON ledger BEGIN SELECT RAISE(ABORT, 'ledger is append-only'); END;
         CREATE TRIGGER IF NOT EXISTS ledger_no_delete BEFORE DELETE ON ledger BEGIN SELECT RAISE(ABORT, 'ledger is append-only'); END;`);

function meter(client: string): string | null {
  const day = dayKey();
  const total = (db.prepare("SELECT COALESCE(SUM(n),0) t FROM meter WHERE day=?").get(day) as { t: number }).t;
  if (total >= LIMITS.dailyRequestsTotal) return "The fellowship has reached today's limit. Please come back tomorrow.";
  const mine = (db.prepare("SELECT n FROM meter WHERE day=? AND client=?").get(day, client) as { n: number } | undefined)?.n ?? 0;
  if (mine >= LIMITS.dailyRequestsPerClient) return "You have reached today's question limit. Please come back tomorrow.";
  db.prepare("INSERT INTO meter VALUES (?,?,1) ON CONFLICT(day,client) DO UPDATE SET n=n+1").run(day, client);
  return null;
}

function seal(payload: unknown): Seal {
  const last = db.prepare("SELECT seal FROM ledger ORDER BY seq DESC LIMIT 1").get() as { seal: string } | undefined;
  const s = makeSeal(last ? JSON.parse(last.seal) : null, payload, new Date().toISOString());
  db.prepare("INSERT INTO ledger VALUES (?,?,?)").run(s.seq, JSON.stringify(s), JSON.stringify(payload));
  return s;
}

// ---------------------------------------------------------------- models
const DEEP = /\b(why|explain|compare|argument|prove|evidence|contradict|reconcile|theolog|doctrine|in depth|deep|thorough)/i;
export function pickTier(question: string): "main" | "deep" {
  return question.length > 280 || DEEP.test(question) ? "deep" : "main";
}

async function ollama(model: string, system: string, contents: Turn[], maxTokens: number) {
  const res = await fetch(`${OLLAMA}/api/chat`, {
    method: "POST",
    signal: AbortSignal.timeout(240_000),
    body: JSON.stringify({
      model, stream: false, keep_alive: "30m",
      options: { num_predict: maxTokens, num_ctx: 8192 },
      messages: [{ role: "system", content: system },
        ...contents.map((t) => ({ role: t.role === "model" ? "assistant" : "user", content: t.text }))],
    }),
  });
  if (!res.ok) throw new Error(`ollama ${model}: HTTP ${res.status}`);
  const d = await res.json() as { message?: { content?: string }; prompt_eval_count?: number; eval_count?: number };
  const text = (d.message?.content ?? "").replace(/<think>[\s\S]*?<\/think>/g, "").trim();
  if (!text) throw new Error(`ollama ${model}: empty reply`);
  return { text, tokens: (d.prompt_eval_count ?? 0) + (d.eval_count ?? 0) };
}

function makeGenerate(order: string[], used: string[]): Generate {
  return async (system, contents, maxTokens) => {
    let last: unknown;
    for (const model of order) {
      try { const r = await ollama(model, system, contents, maxTokens); used.push(model); return r; }
      catch (e) { last = e; }
    }
    throw last;
  };
}

// Last resort when no model answers: code alone, no invention.
function offlineAnswer(question: string, passages: Awaited<ReturnType<typeof gatherScripture>>): string {
  const low = question.toLowerCase();
  const picks = LIBRARY.filter((r) => low.split(/\W+/).some((w) => w.length > 4 && (r.title + r.description).toLowerCase().includes(w))).slice(0, 5);
  return [
    "The fellowship's language models are offline right now, so this answer is assembled by the guards alone, without interpretation.",
    passages.length ? "\n**Scripture you asked about**\n" + passages.map((p) => `- **${p.ref}** (${p.translation}): ${p.text} [L:${p.source}]`).join("\n") : "",
    "\n**Where to research this in the library**\n" + (picks.length ? picks : LIBRARY.slice(0, 4)).map((r) => `- ${r.title} [L:${r.id}]`).join("\n"),
  ].join("\n");
}

// ---------------------------------------------------------------- http
function send(res: ServerResponse, code: number, body: unknown, origin?: string) {
  const h: Record<string, string> = { "content-type": "application/json", "cache-control": "no-store" };
  if (origin && ORIGINS.includes(origin)) Object.assign(h, { "access-control-allow-origin": origin, vary: "Origin",
    "access-control-allow-methods": "GET,POST,OPTIONS", "access-control-allow-headers": "content-type" });
  res.writeHead(code, h).end(JSON.stringify(body));
}

async function readJson(req: IncomingMessage): Promise<any> {
  let raw = "";
  for await (const c of req) { raw += c; if (raw.length > 200_000) throw new Error("too large"); }
  return raw ? JSON.parse(raw) : {};
}

async function health() {
  let installed: string[] = [];
  try { installed = ((await (await fetch(`${OLLAMA}/api/tags`, { signal: AbortSignal.timeout(3000) })).json()) as any).models.map((m: any) => m.name); } catch {}
  const tiers = Object.fromEntries(Object.entries(TIERS).map(([k, m]) => [k, { model: m, ready: installed.includes(m) }]));
  const n = (db.prepare("SELECT COUNT(*) c FROM ledger").get() as { c: number }).c;
  return { ok: true, ollama: installed.length > 0, tiers, agents: AGENTS.length, guards: GUARDS.length, library: LIBRARY.length, sealed: n };
}

let busy = Promise.resolve(); // one turn at a time: 16 GB holds one large model

export const server = createServer(async (req, res) => {
  const origin = req.headers.origin;
  try {
    if (req.method === "OPTIONS") return send(res, 204, {}, origin);
    if (req.url === "/api/health") return send(res, 200, await health(), origin);
    if (req.url === "/api/ledger/verify") {
      const rows = db.prepare("SELECT seal, payload FROM ledger ORDER BY seq").all() as { seal: string; payload: string }[];
      return send(res, 200, { count: rows.length, ...verifyChain(rows.map((r) => JSON.parse(r.seal)), rows.map((r) => JSON.parse(r.payload))) }, origin);
    }
    if (req.url === "/api/ask" && req.method === "POST") {
      const { question, history = [], specialist, depth = "standard" } = await readJson(req);
      const bad = checkInput(question, history);
      if (bad) return send(res, 400, { error: bad }, origin);
      const ip = (req.headers["cf-connecting-ip"] ?? req.headers["x-forwarded-for"] ?? req.socket.remoteAddress ?? "local").toString().split(",")[0];
      const limited = meter(createHash("sha256").update(ip).digest("hex").slice(0, 16));
      if (limited) return send(res, 429, { error: limited }, origin);

      const result = await new Promise<any>((resolve, reject) => {
        busy = busy.then(async () => {
          try {
            const clean: Turn[] = (Array.isArray(history) ? history : [])
              .filter((t: any) => t && (t.role === "user" || t.role === "model") && typeof t.text === "string")
              .map((t: any) => ({ role: t.role, text: t.text.slice(0, 8000) }));
            const passages = await gatherScripture(question);
            const tier = depth === "deep" ? "deep" : depth === "brief" ? "main" : pickTier(question);
            const style = depth === "brief" ? "\n\n[Reader preference: answer briefly, in at most three short paragraphs.]" : depth === "deep" ? "\n\n[Reader preference: answer in depth, with full reasoning and sources.]" : "";
            const order = tier === "deep" ? [TIERS.deep, TIERS.main, TIERS.fallback] : [TIERS.main, TIERS.fallback];
            const facts = evidenceFor(question);
            const asked = question + style + passageContext(passages) + evidenceContext(facts);
            const used: string[] = [];
            let turn;
            try { turn = await runTurn(makeGenerate(order, used), asked, clean, specialist); }
            catch {
              turn = { answer: offlineAnswer(question, passages), route: { keys: [], reason: "models offline" }, sections: [],
                       guards: { problems: [], citations: { cited: [] }, scripture: { refs: passages } }, trace: ["All models unavailable; guard-only answer"], tokens: 0 };
            }
            const models = [...new Set(used)];
            const s = seal({ question, answer: turn.answer, route: turn.route.keys, guardProblems: turn.guards.problems, models, tier });
            resolve({ ...turn, tier, models, retrieved: passages.map((p) => p.ref), evidence: facts.map((f) => f.name), seal: { seq: s.seq, hash: s.hash, at: s.at } });
          } catch (e) { reject(e); }
        });
      });
      return send(res, 200, result, origin);
    }
    if (STATIC_DIR && req.method === "GET" && req.url && !req.url.startsWith("/api/")) {
      const cleanPath = req.url.split("?")[0].replace(/^\/+/, "") || "index.html";
      if (cleanPath === "fellowship.json") {
        return send(res, 200, { url: `http://127.0.0.1:${PORT}` }, origin);
      }
      const candidate = resolve(STATIC_DIR, cleanPath);
      const target = candidate.startsWith(STATIC_DIR) && existsSync(candidate) && !candidate.endsWith("/")
        ? candidate
        : join(STATIC_DIR, "index.html");
      if (existsSync(target)) {
        const ct = MIME[extname(target)] ?? "application/octet-stream";
        res.writeHead(200, { "content-type": ct, "cache-control": target.endsWith(".html") ? "no-cache" : "public, max-age=3600" });
        res.end(readFileSync(target));
        return;
      }
    }
    send(res, 404, { error: "not found" }, origin);
  } catch (e) {
    send(res, 500, { error: "The fellowship hit an internal error." }, origin);
    console.error(e);
  }
});

if (process.argv[1]?.endsWith("server.js")) {
  server.listen(PORT, "127.0.0.1", () => console.log(`Fellowship listening on http://127.0.0.1:${PORT}`, TIERS));
}
