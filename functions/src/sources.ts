// Open-source lookups the fellowship may pull from at answer time.
// Only public, keyless APIs; nothing about the reader is sent, only the
// passage reference. Results are injected as clearly labelled context.
import { checkScripture } from "./guards/scripture.js";
import evidence from "./evidence.json" with { type: "json" };

export interface Passage { ref: string; text: string; translation: string; source: string }

const cache = new Map<string, Passage | null>();

export async function fetchPassage(ref: string, fetcher: typeof fetch = fetch): Promise<Passage | null> {
  if (cache.has(ref)) return cache.get(ref)!;
  let out: Passage | null = null;
  try {
    const res = await fetcher(`https://bible-api.com/${encodeURIComponent(ref)}?translation=web`, { signal: AbortSignal.timeout(6000) });
    if (res.ok) {
      const d = await res.json() as { reference?: string; text?: string; translation_name?: string };
      if (d.text) out = { ref: d.reference ?? ref, text: d.text.trim().slice(0, 2500), translation: d.translation_name ?? "World English Bible", source: "bible_api" };
    }
  } catch { /* offline or slow: answer without it */ }
  cache.set(ref, out);
  return out;
}

// Pull the text of up to three valid references named in the question.
export async function gatherScripture(question: string, fetcher: typeof fetch = fetch): Promise<Passage[]> {
  const refs = checkScripture(question).refs.filter((r) => r.ok && r.book).slice(0, 3)
    .map((r) => `${r.book} ${r.chapter}${r.verse ? ":" + r.verse : ""}`);
  const got = await Promise.all(refs.map((r) => fetchPassage(r, fetcher)));
  return got.filter((p): p is Passage => p !== null);
}

export function passageContext(ps: Passage[]): string {
  if (!ps.length) return "";
  return "\n\n[Retrieved scripture text — quote from this rather than from memory]\n" +
    ps.map((p) => `${p.ref} (${p.translation}, [L:${p.source}]): ${p.text}`).join("\n");
}

// Verified anchor facts for major finds named in the question.
export function evidenceFor(question: string) {
  const low = question.toLowerCase();
  return evidence.items.filter((e) => e.keys.some((k) => low.includes(k))).slice(0, 4);
}

export function evidenceContext(items: ReturnType<typeof evidenceFor>): string {
  if (!items.length) return "";
  return "\n\n[Verified evidence sheet — rely on these facts over memory]\n" + items.map((e) =>
    `- ${e.name} (${e.date}; held: ${e.held}) [${e.status}] [L:${e.source}]: ${e.fact}${e.texts ? " Related: " + e.texts : ""}`).join("\n");
}
