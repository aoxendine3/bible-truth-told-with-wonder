import { useState } from 'react';
import { Compass, Sparkles, Search, BookOpen, ArrowRight } from 'lucide-react';

export interface ResearchTopic {
  id: string;
  label: string;
  tag: string;
  prompt: string;
  mode: 'chat' | 'archaeology' | 'debate';
}

const TOPICS: ResearchTopic[] = [
  {
    id: 'dss',
    label: 'Dead Sea Scrolls',
    tag: 'Manuscripts',
    mode: 'chat',
    prompt: 'How do the Dead Sea Scrolls (including the Great Isaiah Scroll 1QIsa-a) compare to the Masoretic Text and Septuagint, and what is the scholarly consensus?',
  },
  {
    id: 'david',
    label: 'House of David',
    tag: 'Archaeology',
    mode: 'archaeology',
    prompt: 'Summarize the epigraphic evidence for the House of David across the Tel Dan Stele and Mesha Stele, distinguishing consensus from debate.',
  },
  {
    id: 'daniel',
    label: 'Daniel & Babylon',
    tag: 'History',
    mode: 'archaeology',
    prompt: 'Examine Daniel 5, Belshazzar, the Nabonidus Cylinders, and the Darius the Mede historical question with clear [Consensus] and [Debated] labels.',
  },
  {
    id: 'gospels',
    label: 'Gospel Manuscripts',
    tag: 'Textual Criticism',
    mode: 'chat',
    prompt: 'Survey the earliest New Testament papyri (P52, P46, P66, P75) and Codex Sinaiticus, explaining how textual criticism evaluates variants.',
  },
  {
    id: 'resurrection',
    label: 'Resurrection Evidence',
    tag: 'Apologetics',
    mode: 'debate',
    prompt: 'Present the historical case for and against the resurrection of Jesus, including 1 Corinthians 15:3-8 and the primary naturalistic alternatives fairly.',
  },
  {
    id: 'fathers',
    label: 'Early Church Fathers',
    tag: 'Patristics',
    mode: 'chat',
    prompt: 'How did Clement of Rome, Ignatius of Antioch, Polycarp, and Irenaeus cite and preserve the New Testament canon in the first two centuries?',
  },
  {
    id: 'genesis',
    label: 'Genesis & Ancient Near East',
    tag: 'Hermeneutics',
    mode: 'debate',
    prompt: 'Compare Genesis 1–11 with Ancient Near Eastern cosmology and flood texts, presenting major faithful and scholarly interpretive frameworks fairly.',
  },
  {
    id: 'prophecy',
    label: 'Ketef Hinnom & Priestly Blessing',
    tag: 'Epigraphy',
    mode: 'archaeology',
    prompt: 'Explain the significance of the Ketef Hinnom silver scrolls (Numbers 6:24-26) for dating biblical Hebrew texts before the Babylonian exile.',
  },
];

export function TopicalRibbon({
  isDark,
  onSelectTopic,
  onOpenLibrary,
}: {
  isDark: boolean;
  onSelectTopic: (topic: ResearchTopic) => void;
  onOpenLibrary: () => void;
}) {
  const [filter, setFilter] = useState('');
  const needle = filter.trim().toLowerCase();
  const visible = needle
    ? TOPICS.filter((t) => `${t.label} ${t.tag} ${t.prompt}`.toLowerCase().includes(needle))
    : TOPICS;

  return (
    <section
      aria-label="Topical research discovery"
      className={`codex-3d-stage relative overflow-hidden rounded-2xl border mb-5 p-4 ${
        isDark
          ? 'bg-gradient-to-br from-[#121726]/95 via-[#0f1422]/95 to-[#161c2e]/95 border-[#D4AF37]/20'
          : 'bg-gradient-to-br from-[#FFFDF8] via-[#FAF3E6] to-[#F5EBDC] border-[#8B5E34]/25 shadow-sm'
      }`}
    >
      <div
        aria-hidden="true"
        className={`codex-ambient-orb absolute -top-12 -right-12 w-56 h-56 rounded-full blur-3xl ${
          isDark ? 'bg-[#D4AF37]/15' : 'bg-[#8B5E34]/12'
        }`}
      />
      <div className="relative flex flex-wrap items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
          <Compass className={`w-4 h-4 ${isDark ? 'text-[#D4AF37]' : 'text-[#7C3F11]'}`} />
          <span className={`text-xs font-bold uppercase tracking-wider ${isDark ? 'text-[#F3E5AB]' : 'text-[#7C3F11]'}`}>
            Quick Topical Research &amp; Deep Study
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className={`w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 ${isDark ? 'text-slate-400' : 'text-[#6B5B4B]'}`} />
            <input
              type="search"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Filter topics…"
              aria-label="Filter research topics"
              className={`pl-8 pr-3 py-1 rounded-lg text-xs border outline-none transition w-40 sm:w-52 ${
                isDark
                  ? 'bg-[#0b0f19]/90 border-slate-700 text-slate-200 placeholder-slate-500 focus:border-[#D4AF37]'
                  : 'bg-white border-[#8B5E34]/25 text-[#231d16] placeholder-[#8B7B6B] focus:border-[#7C3F11]'
              }`}
            />
          </div>
          <button
            type="button"
            onClick={onOpenLibrary}
            className={`codex-3d-pill inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold border ${
              isDark
                ? 'bg-[#D4AF37]/15 border-[#D4AF37]/40 text-[#F3E5AB] hover:bg-[#D4AF37]/25'
                : 'bg-[#7C3F11]/10 border-[#7C3F11]/30 text-[#7C3F11] hover:bg-[#7C3F11]/20'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>85-Source Library</span>
          </button>
        </div>
      </div>

      <div className="relative grid grid-cols-2 sm:grid-cols-4 gap-2">
        {visible.map((topic) => (
          <button
            key={topic.id}
            type="button"
            onClick={() => onSelectTopic(topic)}
            className={`codex-3d-card group text-left rounded-xl border px-3 py-2.5 ${
              isDark
                ? 'bg-[#0d1220]/85 border-slate-800 hover:border-[#D4AF37]/55 text-slate-200'
                : 'bg-white/90 border-[#8B5E34]/20 hover:border-[#7C3F11]/55 text-[#231d16]'
            }`}
          >
            <div className="flex items-center justify-between gap-1 mb-0.5">
              <span className={`text-[10px] font-bold uppercase tracking-wider ${isDark ? 'text-[#D4AF37]' : 'text-[#8B5E34]'}`}>
                {topic.tag}
              </span>
              <ArrowRight className={`w-3 h-3 opacity-40 group-hover:opacity-100 group-hover:translate-x-0.5 transition ${isDark ? 'text-[#D4AF37]' : 'text-[#7C3F11]'}`} />
            </div>
            <div className="text-xs font-semibold leading-snug flex items-center gap-1">
              <Sparkles className="w-3 h-3 shrink-0 opacity-60" />
              <span className="truncate">{topic.label}</span>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
