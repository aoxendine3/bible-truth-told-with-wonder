// Talks to the sovereign fellowship server (on the owner's Mac, reached
// through a Cloudflare tunnel). The address lives in /fellowship.json so it
// can change without rebuilding the site.
export interface Health {
  ok: boolean; ollama: boolean; agents: number; guards: number; library: number; sealed: number;
  tiers: Record<string, { model: string; ready: boolean }>;
}
export interface FellowshipAnswer {
  answer: string;
  route: { keys: string[]; reason: string };
  sections: { key: string; name: string; revised: boolean }[];
  guards: { problems: string[]; citations: { cited: string[] }; scripture: { refs: unknown[] } };
  trace: string[]; tier: string; models: string[]; retrieved: string[]; evidence?: string[];
  seal: { seq: number; hash: string; at: string };
}
export type Depth = 'brief' | 'standard' | 'deep';

let base: Promise<string> | null = null;
function endpoint(): Promise<string> {
  const env = import.meta.env.VITE_FELLOWSHIP_URL as string | undefined;
  if (env) return Promise.resolve(env.replace(/\/$/, ''));
  if (typeof window !== 'undefined') {
    const { hostname, port, protocol, origin } = window.location;
    if ((hostname === '127.0.0.1' || hostname === 'localhost') && (port === '8790' || port === '8791')) {
      return Promise.resolve(origin.replace(/\/$/, ''));
    }
    if (protocol === 'capacitor:' || protocol === 'file:') {
      return Promise.resolve('http://127.0.0.1:8790');
    }
  }
  base ??= fetch('/fellowship.json', { cache: 'no-store' })
    .then((r) => (r.ok ? r.json() : Promise.reject(new Error('missing'))))
    .then((j) => String(j.url).replace(/\/$/, ''))
    .catch(() => 'http://127.0.0.1:8790');
  return base;
}

async function fetchWithLocalFallback(path: string, init?: RequestInit): Promise<Response> {
  const primary = await endpoint();
  try {
    return await fetch(`${primary}${path}`, init);
  } catch (err) {
    if (primary !== 'http://127.0.0.1:8790') {
      return await fetch(`http://127.0.0.1:8790${path}`, init);
    }
    throw err;
  }
}

export async function fellowshipHealth(): Promise<Health | null> {
  try {
    const r = await fetchWithLocalFallback('/api/health', { signal: AbortSignal.timeout(6000) });
    return r.ok ? await r.json() : null;
  } catch { return null; }
}

export class FellowshipError extends Error { constructor(msg: string, public limited = false) { super(msg); } }

export interface AskOptions {
  translation?: string;
  lens?: string;
  backendMode?: 'auto' | 'offline';
  preferredModel?: string;
}

export async function askFellowship(
  question: string,
  history: { role: string; text: string }[],
  specialist?: string,
  depth: Depth = 'standard',
  opts: AskOptions = {},
): Promise<FellowshipAnswer> {
  const clean = history.filter((m) => m.role === 'user' || m.role === 'model').map((m) => ({ role: m.role, text: m.text }));
  let r: Response;
  try {
    r = await fetchWithLocalFallback('/api/ask', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ question, history: clean, specialist, depth, ...opts }),
      signal: AbortSignal.timeout(600_000),
    });
  } catch {
    const onWeb = typeof window !== 'undefined' && !['127.0.0.1', 'localhost'].includes(window.location.hostname) && window.location.protocol.startsWith('http');
    throw new FellowshipError(
      onWeb
        ? 'The live fellowship server is offline right now. Open Bible Codex, Library, Atlas, Paleography, and Debates work immediately in your browser — or download the standalone macOS / Windows desktop app to run the full AI Research Fellowship locally on your own device with Ollama.'
        : 'Could not reach the local Fellowship server on 127.0.0.1:8790. Ensure the desktop app backend (or Ollama on :11434) is running, or switch Backend Mode to Offline Guard-Only in Settings.'
    );
  }
  const body = await r.json().catch(() => ({}));
  if (!r.ok) throw new FellowshipError(body.error ?? 'The fellowship could not answer just now.', r.status === 429);
  return body;
}
