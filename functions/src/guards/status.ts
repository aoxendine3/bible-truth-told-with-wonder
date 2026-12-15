// G3 Scholarly Status Guard: answers that make historical, archaeological
// or textual claims must label them [Consensus], [Debated] or [Minority].
const CLAIMY = /\b(archaeolog|excavat|inscription|stele|manuscript|dated? to|century (bc|bce|ad|ce)|\d{3,4}\s?(bc|bce)|historian|scholars|dead sea|chronolog)/i;
const LABEL = /\[(Consensus|Debated|Minority)\]/g;

export function checkStatus(answer: string): { labels: Record<string, number>; problems: string[] } {
  const labels: Record<string, number> = { Consensus: 0, Debated: 0, Minority: 0 };
  for (const m of answer.matchAll(LABEL)) labels[m[1]]++;
  const total = labels.Consensus + labels.Debated + labels.Minority;
  const problems = CLAIMY.test(answer) && total === 0
    ? ["historical or textual claims carry no [Consensus]/[Debated]/[Minority] label"] : [];
  return { labels, problems };
}
