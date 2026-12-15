// G2 Library Citation Guard: every [L:id] cited must exist in the library,
// and answers that name a URL outside the library are flagged.
import library from "../library.json" with { type: "json" };

export const LIBRARY = library.resources;
const IDS = new Set(LIBRARY.map((r) => r.id));
const HOSTS = new Set(LIBRARY.map((r) => new URL(r.url).hostname.replace(/^www\./, "")));

export function checkCitations(answer: string): { cited: string[]; problems: string[] } {
  const cited = [...answer.matchAll(/\[L:([a-z0-9_]+)\]/g)].map((m) => m[1]);
  const problems = cited.filter((id) => !IDS.has(id)).map((id) => `unknown library id [L:${id}]`);
  // Malformed forms such as "L:[id]" or "(L:id)" must be rewritten as [L:id].
  const malformed = [...answer.matchAll(/L:\[[a-z0-9_]+\]|\(L:[a-z0-9_]+\)/g)].map((m) => m[0]);
  if (malformed.length) problems.push(`malformed citation(s) ${[...new Set(malformed)].join(", ")}: write them exactly as [L:id]`);
  if (cited.length === 0 && /\b(archaeolog|inscription|manuscript|stele|chronicle|excavat|scroll|historian|scholars)/i.test(answer)) {
    problems.push("historical claims are made but no library source is cited as [L:id]");
  }
  for (const m of answer.matchAll(/https?:\/\/([^\s/)\]>"']+)/g)) {
    const host = m[1].replace(/^www\./, "").toLowerCase();
    if (![...HOSTS].some((h) => host === h || host.endsWith("." + h))) problems.push(`link outside the library: ${host}`);
  }
  return { cited: [...new Set(cited)], problems };
}
