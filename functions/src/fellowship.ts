// The research fellowship: routing, specialist answers, guard pass,
// synthesis. Model calls go through the injected `generate` function so the
// whole flow is testable without network access.
import team from "./team.json" with { type: "json" };
import { LIBRARY, checkCitations } from "./guards/citation.js";
import { checkScripture } from "./guards/scripture.js";
import { checkStatus } from "./guards/status.js";
import { LIMITS } from "./guards/budget.js";

export type Role = "user" | "model";
export interface Turn { role: Role; text: string }
export type Generate = (system: string, contents: Turn[], maxTokens: number) => Promise<{ text: string; tokens: number }>;

type Agent = (typeof team.agents)[number];
export const AGENTS: Agent[] = team.agents;
export const GUARDS = team.deterministic;
const BY_KEY = new Map(AGENTS.map((a) => [a.key, a]));
const SPECIALISTS = AGENTS.filter((a) => a.kind === "specialist");

// ---------------------------------------------------------------- routing
// A route ending in a space is a whole word ("tel "); otherwise it is a stem
// matched at the start of a word ("archaeolog" matches "archaeology").
const RX = new Map<string, RegExp>();
function routeRegex(r: string): RegExp {
  let rx = RX.get(r);
  if (!rx) {
    const body = r.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    rx = new RegExp("\\b" + body + (r.endsWith(" ") ? "\\b" : ""), "i");
    RX.set(r, rx);
  }
  return rx;
}

export function route(question: string, forced?: string): { keys: string[]; reason: string } {
  if (forced && BY_KEY.has(forced) && forced !== "fellow") return { keys: [forced], reason: "chosen by the reader" };
  const low = question.toLowerCase();
  const scored = SPECIALISTS
    .map((a) => ({ key: a.key, hits: (a.routes ?? []).filter((r) => routeRegex(r).test(low)).length }))
    .filter((s) => s.hits > 0)
    .sort((x, y) => y.hits - x.hits || SPECIALISTS.findIndex((a) => a.key === x.key) - SPECIALISTS.findIndex((a) => a.key === y.key));
  if (scored.length === 0) return { keys: ["study_mentor"], reason: "no specialist keywords; the Study Mentor answers general questions" };
  // Take the top scorer, plus any others close behind, up to the cap.
  const top = scored[0].hits;
  const keys = scored.filter((s) => s.hits >= Math.max(1, top - 1)).slice(0, LIMITS.maxSpecialists).map((s) => s.key);
  return { keys, reason: `keyword match: ${keys.map((k) => BY_KEY.get(k)!.name).join(", ")}` };
}

// ---------------------------------------------------------------- prompts
const LIBRARY_MENU = LIBRARY.map((r) => `[L:${r.id}] ${r.title} — ${r.description}`).join("\n");

export const HOUSE_RULES = `
## House rules of the fellowship (apply to every answer)
- Cite only from the research library below, as [L:id]. Never cite a book, article, URL or source that is not in the library. If the library has nothing relevant, say so plainly.
- Give Bible references as Book chapter:verse (for example Daniel 5:30). Never invent a reference; if unsure of the exact verse, give the chapter only.
- Label every historical, archaeological or textual claim with its scholarly status: [Consensus], [Debated] or [Minority]. Never present a debated point as settled.
- Separate what the text says, what the evidence shows, and what is a matter of faith or interpretation.
- Represent other views fairly, in terms their own scholars would accept.
- You have no web access and no tools; never claim to have looked something up.
- Style: markdown, short paragraphs, no filler, no flattery. Write with reverence and wonder, but let the evidence lead.

## Research library
${LIBRARY_MENU}
`;

export function systemFor(key: string, team: string): string {
  const a = BY_KEY.get(key)!;
  return `${a.instruction}\n\nYou are ${a.name} (${a.id}). Other members of the fellowship: ${team}. If part of a question belongs to another member, answer your part and name them.\n${HOUSE_RULES}`;
}

// ---------------------------------------------------------------- guards
export interface GuardReport {
  scripture: ReturnType<typeof checkScripture>;
  citations: ReturnType<typeof checkCitations>;
  status: ReturnType<typeof checkStatus>;
  problems: string[];
}

export function runGuards(text: string): GuardReport {
  const scripture = checkScripture(text);
  const citations = checkCitations(text);
  const status = checkStatus(text);
  return { scripture, citations, status, problems: [...scripture.problems, ...citations.problems, ...status.problems] };
}

// ---------------------------------------------------------------- one turn
export interface Section { key: string; name: string; text: string; guards: GuardReport; revised: boolean }
export interface TurnResult {
  answer: string;
  route: { keys: string[]; reason: string };
  sections: Section[];
  guards: GuardReport;
  tokens: number;
  trace: string[];
}

export async function runTurn(generate: Generate, question: string, history: Turn[], forced?: string): Promise<TurnResult> {
  const trace: string[] = [];
  let tokens = 0;
  const r = route(question, forced);
  trace.push(`Senior Research Fellow routed to ${r.keys.join(", ")} (${r.reason})`);
  const roster = AGENTS.map((a) => a.name).join(", ");
  const past = history.slice(-LIMITS.maxHistoryTurns);

  const sections: Section[] = await Promise.all(r.keys.map(async (key) => {
    const name = BY_KEY.get(key)!.name;
    const system = systemFor(key, roster);
    const contents: Turn[] = [...past, { role: "user", text: question }];
    let out = await generate(system, contents, LIMITS.maxOutputTokens);
    tokens += out.tokens;
    let guards = runGuards(out.text);
    let revised = false;
    for (let i = 0; i < LIMITS.maxRevisions && guards.problems.length; i++) {
      trace.push(`${name}: guards found ${guards.problems.length} problem(s); asking for a revision`);
      const fix = await generate(system, [...contents, { role: "model", text: out.text },
        { role: "user", text: "The fellowship's guards found these problems in your answer:\n- " + guards.problems.join("\n- ") +
          "\nRewrite the whole answer fixing every problem. Keep everything that was correct." }], LIMITS.maxOutputTokens);
      tokens += fix.tokens;
      const g2 = runGuards(fix.text);
      if (g2.problems.length <= guards.problems.length) { out = fix; guards = g2; revised = true; }
    }
    trace.push(`${name}: ${guards.problems.length ? guards.problems.length + " problem(s) remain, shown to the reader" : "passed all guards"}`);
    return { key, name, text: out.text, guards, revised };
  }));

  let answer = sections[0].text;
  if (sections.length > 1) {
    const syn = await generate(systemFor("fellow", roster),
      [{ role: "user", text: `Question:\n${question}\n\nSpecialist answers:\n` +
        sections.map((s) => `### ${s.name}\n${s.text}`).join("\n\n") }], LIMITS.maxOutputTokens);
    tokens += syn.tokens;
    answer = syn.text;
    trace.push("Senior Research Fellow wrote the synthesis");
  }
  const guards = runGuards(answer);
  trace.push(`Final answer: ${guards.problems.length ? guards.problems.length + " guard problem(s) flagged" : "all guards passed"}`);
  return { answer, route: r, sections, guards, tokens, trace };
}
