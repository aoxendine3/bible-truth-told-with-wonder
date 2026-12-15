import { onCall, HttpsError } from "firebase-functions/v2/https";
import { setGlobalOptions } from "firebase-functions/v2";
import { initializeApp } from "firebase-admin/app";
import { getFirestore, FieldValue } from "firebase-admin/firestore";
import { GoogleGenAI } from "@google/genai";
import { createHash } from "node:crypto";
import { runTurn, AGENTS, GUARDS, type Generate, type Turn } from "./fellowship.js";
import { LIBRARY } from "./guards/citation.js";
import { LIMITS, checkInput, dayKey } from "./guards/budget.js";
import { makeSeal, verifyChain, type Seal } from "./guards/notary.js";

initializeApp();
const db = getFirestore();
setGlobalOptions({ region: "us-central1", maxInstances: 5 });

// Stable model from https://firebase.google.com/docs/ai-logic/models (checked 2026-12-14).
export const MODEL = "gemini-3.8-flash";
// Vertex AI with the function's own service account: no API key exists.
const ai = new GoogleGenAI({ vertexai: true, project: process.env.GCLOUD_PROJECT, location: "global" });

const generate: Generate = async (system, contents, maxTokens) => {
  const res = await ai.models.generateContent({
    model: MODEL,
    contents: contents.map((t) => ({ role: t.role, parts: [{ text: t.text }] })),
    config: { systemInstruction: system, maxOutputTokens: maxTokens },
  });
  return { text: res.text ?? "", tokens: res.usageMetadata?.totalTokenCount ?? 0 };
};

const callOpts = { enforceAppCheck: true, timeoutSeconds: 300, memory: "512MiB" as const };

// G4 Budget Meter: per-client and project-wide daily caps, counted in Firestore.
async function meter(clientKey: string) {
  const day = dayKey();
  const ref = db.doc(`meter/${day}`);
  await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    const d = snap.data() ?? {};
    if ((d.total ?? 0) >= LIMITS.dailyRequestsTotal) throw new HttpsError("resource-exhausted", "The fellowship has reached today's limit. Please come back tomorrow.");
    if ((d.clients?.[clientKey] ?? 0) >= LIMITS.dailyRequestsPerClient) throw new HttpsError("resource-exhausted", "You have reached today's question limit. Please come back tomorrow.");
    tx.set(ref, { total: FieldValue.increment(1), clients: { [clientKey]: FieldValue.increment(1) } }, { merge: true });
  });
}

// G5 Notary: seal into the chain under a transaction so seq never forks.
async function seal(payload: Record<string, unknown>): Promise<Seal> {
  const head = db.doc("ledger/head");
  return db.runTransaction(async (tx) => {
    const h = await tx.get(head);
    const prev = (h.exists ? (h.data()!.seal as Seal) : null);
    const s = makeSeal(prev, payload, new Date().toISOString());
    tx.set(db.doc(`ledger/head/seals/${String(s.seq).padStart(10, "0")}`), { seal: s, payload });
    tx.set(head, { seal: s });
    return s;
  });
}

export const ask = onCall(callOpts, async (req) => {
  const { question, history = [], specialist } = (req.data ?? {}) as { question: unknown; history?: Turn[]; specialist?: string };
  const bad = checkInput(question, history);
  if (bad) throw new HttpsError("invalid-argument", bad);
  const ip = req.rawRequest.headers["x-forwarded-for"]?.toString().split(",")[0] ?? req.rawRequest.ip ?? "unknown";
  const clientKey = createHash("sha256").update(ip).digest("hex").slice(0, 16); // hashed, never stored raw
  await meter(clientKey);

  const clean: Turn[] = (history as Turn[])
    .filter((t) => t && (t.role === "user" || t.role === "model") && typeof t.text === "string")
    .map((t) => ({ role: t.role, text: t.text.slice(0, LIMITS.maxQuestionChars * 2) }));
  const result = await runTurn(generate, question as string, clean, specialist);

  const s = await seal({
    question, answer: result.answer, route: result.route.keys,
    guardProblems: result.guards.problems, tokens: result.tokens, model: MODEL,
  });
  return { ...result, seal: { seq: s.seq, hash: s.hash, at: s.at } };
});

export const catalog = onCall({ enforceAppCheck: true }, async () => ({
  agents: AGENTS.map(({ key, id, name, kind, description }) => ({ key, id, name, kind, description })),
  guards: GUARDS,
  library: LIBRARY,
  model: MODEL,
}));

export const verifyLedger = onCall({ enforceAppCheck: true, timeoutSeconds: 120 }, async () => {
  const snap = await db.collection("ledger/head/seals").orderBy("seal.seq").get();
  const seals = snap.docs.map((d) => d.data().seal as Seal);
  const payloads = snap.docs.map((d) => d.data().payload);
  return { count: seals.length, ...verifyChain(seals, payloads) };
});
