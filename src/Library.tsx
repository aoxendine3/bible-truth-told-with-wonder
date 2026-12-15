import { useEffect, useMemo, useState } from 'react';
import {
  ExternalLink, Search, ShieldCheck, Users, BookOpenText, ScrollText, Landmark, Hourglass, Church,
  Lightbulb, Scale, GraduationCap, Activity, MessageSquare,
} from 'lucide-react';
import { fellowshipHealth, type Health } from './fellowshipClient';
import team from '../functions/src/team.json';
import library from '../functions/src/library.json';

// The same files the backend reads, so the page and the agents never disagree.
const CATEGORY_STYLE: Record<string, { icon: typeof Search; hue: string }> = {
  'Bible texts & languages': { icon: BookOpenText, hue: '#D4AF37' },
  'Manuscripts & textual criticism': { icon: ScrollText, hue: '#C9874A' },
  'Archaeology & inscriptions': { icon: Landmark, hue: '#B5835A' },
  'Ancient history': { icon: Hourglass, hue: '#8FA7C9' },
  'Church history & the Fathers': { icon: Church, hue: '#A88BC9' },
  'Theology & commentary': { icon: Lightbulb, hue: '#7FB69A' },
  'Apologetics & philosophy of religion': { icon: Scale, hue: '#C97F7F' },
  'Study & teaching': { icon: GraduationCap, hue: '#6FB3C2' },
};

const ACCESS_LABEL: Record<string, string> = {
  open: 'Free to read',
  'free-account': 'Free account',
  catalogue: 'Free to search',
};

export function LibraryView({
  isDark,
  onAskAgent,
  onAskSource,
}: {
  isDark: boolean;
  onAskAgent?: (agentKey: string, agentName: string) => void;
  onAskSource?: (sourceId: string, sourceTitle: string) => void;
}) {
  const [q, setQ] = useState('');
  const [health, setHealth] = useState<Health | null | 'down'>(null);
  useEffect(() => { fellowshipHealth().then((h) => setHealth(h ?? 'down')); }, []);
  const card = isDark ? 'bg-[#171c29] border-slate-800 text-slate-200' : 'bg-white border-[#8B5E34]/20 text-[#231d16] shadow-sm';
  const muted = isDark ? 'text-slate-400' : 'text-[#5c4a36]';
  const accent = isDark ? 'text-[#D4AF37]' : 'text-[#7C3F11]';

  const groups = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const hits = library.resources.filter((r) =>
      !needle || `${r.title} ${r.description} ${r.category} ${r.id}`.toLowerCase().includes(needle));
    const by = new Map<string, typeof hits>();
    for (const r of hits) by.set(r.category, [...(by.get(r.category) ?? []), r]);
    return [...by.entries()];
  }, [q]);

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 space-y-8">
      <section>
        <h2 className={`flex items-center gap-2 text-lg font-semibold mb-1 ${accent}`}>
          <Users className="w-5 h-5" /> The Research Fellowship
        </h2>
        <p className={`text-sm mb-4 ${muted}`}>
          Every question goes to the Senior Research Fellow, who sends it to the right specialists. Their answers are
          checked by five automatic guards before you see them, and every answer is sealed in a tamper-evident record.
        </p>
        <div className={`mb-4 inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs ${card}`} role="status">
          <Activity className="w-3.5 h-3.5" />
          {health === null && 'Checking the fellowship…'}
          {health === 'down' && 'The fellowship is resting right now. The library is still open.'}
          {health && health !== 'down' && (
            <span>
              <span className="font-semibold text-emerald-400">Online</span>
              {` · ${health.agents} agents · ${health.guards} guards · models ready: ${Object.values(health.tiers).filter((t) => t.ready).length}/${Object.keys(health.tiers).length} · ${health.sealed} answers sealed`}
            </span>
          )}
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {team.agents.map((a) => (
            <div key={a.key} className={`codex-3d-card flex flex-col justify-between rounded-xl border p-4 ${card}`}>
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-semibold">{a.name}</span>
                  <span className={`text-[11px] font-mono ${muted}`}>{a.id}</span>
                </div>
                <p className={`text-sm mt-1.5 leading-relaxed ${muted}`}>{a.description}</p>
              </div>
              {onAskAgent && (
                <button
                  type="button"
                  onClick={() => onAskAgent(a.key, a.name)}
                  className={`codex-3d-pill mt-3 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                    isDark
                      ? 'bg-[#D4AF37]/15 border-[#D4AF37]/40 text-[#F3E5AB] hover:bg-[#D4AF37]/25'
                      : 'bg-[#7C3F11]/10 border-[#7C3F11]/30 text-[#7C3F11] hover:bg-[#7C3F11]/20'
                  }`}
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Speak to {a.name}</span>
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className={`flex items-center gap-2 text-lg font-semibold mb-3 ${accent}`}>
          <ShieldCheck className="w-5 h-5" /> The Guards
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {team.deterministic.map((g) => (
            <div key={g.key} className={`rounded-xl border p-4 ${card}`}>
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-semibold">{g.name}</span>
                <span className={`text-[11px] font-mono ${muted}`}>{g.id}</span>
              </div>
              <p className={`text-sm mt-1.5 leading-relaxed ${muted}`}>{g.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="flex flex-wrap items-end justify-between gap-3 mb-3">
          <div>
            <h2 className={`text-lg font-semibold ${accent}`}>Research Library</h2>
            <p className={`text-sm ${muted}`}>
              {library.resources.length} open scholarly resources. The fellowship cites only from this list.
            </p>
          </div>
          <label className={`flex items-center gap-2 rounded-lg border px-3 py-2 w-full sm:w-80 ${card}`}>
            <Search className="w-4 h-4 opacity-60" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search the library"
              className="bg-transparent outline-none text-sm flex-1"
            />
          </label>
        </div>
        {groups.length === 0 && <p className={`text-sm ${muted}`}>Nothing in the library matches that search.</p>}
        <div className="space-y-6">
          {groups.map(([category, items]) => {
            const style = CATEGORY_STYLE[category] ?? { icon: BookOpenText, hue: '#D4AF37' };
            const Icon = style.icon;
            return (
            <div key={category}>
              <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider mb-2" style={{ color: style.hue }}>
                <Icon className="w-4 h-4" aria-hidden="true" /> {category}
                <span className={`font-normal normal-case tracking-normal ${muted}`}>({items.length})</span>
              </h3>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((r) => (
                  <div
                    key={r.id}
                    className={`codex-3d-card group relative overflow-hidden flex flex-col justify-between rounded-xl border p-4 pl-5 ${card}`}
                  >
                    <span className="absolute inset-y-0 left-0 w-1" style={{ background: style.hue }} aria-hidden="true" />
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <a
                          href={r.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-semibold leading-snug hover:underline"
                          aria-label={`${r.title} (opens in a new tab)`}
                        >
                          {r.title}
                        </a>
                        <a href={r.url} target="_blank" rel="noopener noreferrer" aria-label={`Open ${r.title}`}>
                          <ExternalLink className="w-4 h-4 shrink-0 opacity-50 group-hover:opacity-100" />
                        </a>
                      </div>
                      <p className={`text-sm mt-1.5 leading-relaxed ${muted}`}>{r.description}</p>
                    </div>
                    <div className={`mt-3 flex items-center justify-between gap-2 text-[11px] ${muted}`}>
                      <div className="flex gap-2">
                        <span className="font-mono">[L:{r.id}]</span>
                        <span>· {ACCESS_LABEL[r.access] ?? r.access}</span>
                      </div>
                      {onAskSource && (
                        <button
                          type="button"
                          onClick={() => onAskSource(r.id, r.title)}
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold border transition ${
                            isDark
                              ? 'border-[#D4AF37]/35 text-[#F3E5AB] hover:bg-[#D4AF37]/15'
                              : 'border-[#7C3F11]/30 text-[#7C3F11] hover:bg-[#7C3F11]/10'
                          }`}
                        >
                          <MessageSquare className="w-3 h-3" />
                          <span>Ask AI</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
