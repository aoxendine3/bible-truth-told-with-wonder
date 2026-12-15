// G5 Notary: append-only SHA-256 hash chain. Each seal commits to the
// previous seal, so any later edit, reorder or deletion breaks the chain.
// This is tamper evidence, not proof of authorship: no signing key is claimed.
import { createHash } from "node:crypto";

export interface Seal {
  seq: number;
  prev: string;
  payloadHash: string;
  hash: string;
  at: string;
}

export function canonical(v: unknown): string {
  if (Array.isArray(v)) return "[" + v.map(canonical).join(",") + "]";
  if (v && typeof v === "object") {
    return "{" + Object.keys(v as object).sort()
      .map((k) => JSON.stringify(k) + ":" + canonical((v as Record<string, unknown>)[k])).join(",") + "}";
  }
  return JSON.stringify(v);
}

const sha = (s: string) => createHash("sha256").update(s).digest("hex");
export const GENESIS = "0".repeat(64);

export function makeSeal(prev: Seal | null, payload: unknown, at: string): Seal {
  const seq = prev ? prev.seq + 1 : 0;
  const prevHash = prev ? prev.hash : GENESIS;
  const payloadHash = sha(canonical(payload));
  return { seq, prev: prevHash, payloadHash, at, hash: sha(`${seq}|${prevHash}|${payloadHash}|${at}`) };
}

export function verifyChain(seals: Seal[], payloads?: unknown[]): { ok: boolean; brokenAt?: number } {
  let prev = GENESIS;
  for (let i = 0; i < seals.length; i++) {
    const s = seals[i];
    const recomputed = sha(`${s.seq}|${s.prev}|${s.payloadHash}|${s.at}`);
    const payloadOk = !payloads || sha(canonical(payloads[i])) === s.payloadHash;
    if (s.seq !== i || s.prev !== prev || s.hash !== recomputed || !payloadOk) return { ok: false, brokenAt: i };
    prev = s.hash;
  }
  return { ok: true };
}
