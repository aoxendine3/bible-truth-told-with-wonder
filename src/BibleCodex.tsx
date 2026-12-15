import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Columns3,
  Copy,
  Feather,
  Highlighter,
  Layers,
  MessageSquare,
  Moon,
  Plus,
  Search,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import {
  BOOKS,
  BibleChapterResult,
  SearchHit,
  TRANSLATIONS,
  fetchBibleChapter,
  parseReference,
  searchLoadedScripture,
} from './bibleService';

interface ReadingTab {
  id: string;
  book: string;
  chapter: number;
  translation: string;
}

interface HighlightMap {
  [verseKey: string]: 'gold' | 'crimson' | 'sage' | 'lapis';
}

interface NoteMap {
  [verseKey: string]: string;
}

interface BibleCodexProps {
  isDark: boolean;
  onAskFellowship: (prompt: string) => void;
}

const DEFAULT_TABS: ReadingTab[] = [
  { id: 'tab-john-1', book: 'John', chapter: 1, translation: 'kjv' },
  { id: 'tab-gen-1', book: 'Genesis', chapter: 1, translation: 'kjv' },
  { id: 'tab-ps-23', book: 'Psalms', chapter: 23, translation: 'web' },
];

const HIGHLIGHT_STYLES: Record<'gold' | 'crimson' | 'sage' | 'lapis', { parchment: string; dark: string; label: string }> = {
  gold: { parchment: 'bg-amber-300/35 border-l-2 border-amber-700/60', dark: 'bg-amber-400/15 border-l-2 border-amber-400/70', label: 'Gold Leaf' },
  crimson: { parchment: 'bg-rose-300/30 border-l-2 border-rose-800/60', dark: 'bg-rose-500/15 border-l-2 border-rose-400/70', label: 'Rubric' },
  sage: { parchment: 'bg-emerald-300/25 border-l-2 border-emerald-800/60', dark: 'bg-emerald-500/15 border-l-2 border-emerald-400/70', label: 'Olive' },
  lapis: { parchment: 'bg-sky-300/25 border-l-2 border-sky-800/60', dark: 'bg-sky-500/15 border-l-2 border-sky-400/70', label: 'Lapis' },
};

function tokenizeWords(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 3),
  );
}

export const BibleCodex: React.FC<BibleCodexProps> = ({ isDark, onAskFellowship }) => {
  const [tabs, setTabs] = useState<ReadingTab[]>(() => {
    try {
      const saved = localStorage.getItem('codex_tabs_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return DEFAULT_TABS;
  });
  const [activeTabId, setActiveTabId] = useState<string>(() => tabs[0]?.id || DEFAULT_TABS[0].id);
  const [parchmentMode, setParchmentMode] = useState<boolean>(true);
  const [compareMode, setCompareMode] = useState<boolean>(false);
  const [compareTranslations, setCompareTranslations] = useState<string[]>(['kjv', 'web', 'ylt']);
  const [highlightVariance, setHighlightVariance] = useState<boolean>(true);
  const [showDrawer, setShowDrawer] = useState<boolean>(false);
  const [drawerTab, setDrawerTab] = useState<'books' | 'search' | 'notes'>('books');
  const [testamentFilter, setTestamentFilter] = useState<'ALL' | 'OT' | 'NT'>('ALL');
  const [searchInput, setSearchInput] = useState<string>('');
  const [searchHits, setSearchHits] = useState<SearchHit[]>([]);
  const [selectedVerse, setSelectedVerse] = useState<number | null>(null);
  const [copiedVerse, setCopiedVerse] = useState<number | null>(null);
  const [noteDraft, setNoteDraft] = useState<string>('');

  const [highlights, setHighlights] = useState<HighlightMap>(() => {
    try {
      return JSON.parse(localStorage.getItem('codex_highlights_v1') || '{}');
    } catch {
      return {};
    }
  });
  const [notes, setNotes] = useState<NoteMap>(() => {
    try {
      return JSON.parse(localStorage.getItem('codex_notes_v1') || '{}');
    } catch {
      return {};
    }
  });
  const [bookmarks, setBookmarks] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('codex_bookmarks_v1') || '["John 1:1","Psalms 23:1"]');
    } catch {
      return ['John 1:1', 'Psalms 23:1'];
    }
  });

  const [chapterData, setChapterData] = useState<Record<string, BibleChapterResult>>({});
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const activeTab = useMemo(
    () => tabs.find((t) => t.id === activeTabId) || tabs[0],
    [tabs, activeTabId],
  );

  const currentBookMeta = useMemo(
    () => BOOKS.find((b) => b.name === activeTab.book) || BOOKS[42],
    [activeTab.book],
  );

  useEffect(() => {
    try {
      localStorage.setItem('codex_tabs_v1', JSON.stringify(tabs));
    } catch {
      // ignore
    }
  }, [tabs]);

  useEffect(() => {
    try {
      localStorage.setItem('codex_highlights_v1', JSON.stringify(highlights));
    } catch {
      // ignore
    }
  }, [highlights]);

  useEffect(() => {
    try {
      localStorage.setItem('codex_notes_v1', JSON.stringify(notes));
    } catch {
      // ignore
    }
  }, [notes]);

  useEffect(() => {
    try {
      localStorage.setItem('codex_bookmarks_v1', JSON.stringify(bookmarks));
    } catch {
      // ignore
    }
  }, [bookmarks]);

  const activeTranslationsList = useMemo(() => {
    if (!compareMode) return [activeTab.translation];
    const list = compareTranslations.includes(activeTab.translation)
      ? compareTranslations
      : [activeTab.translation, ...compareTranslations.slice(0, 2)];
    return list.slice(0, 3);
  }, [compareMode, compareTranslations, activeTab.translation]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setErrorMsg(null);
    Promise.all(
      activeTranslationsList.map(async (tr) => {
        const res = await fetchBibleChapter(activeTab.book, activeTab.chapter, tr);
        return [tr, res] as const;
      }),
    )
      .then((entries) => {
        if (cancelled) return;
        const map: Record<string, BibleChapterResult> = {};
        for (const [tr, res] of entries) map[tr] = res;
        setChapterData(map);
      })
      .catch((err) => {
        if (cancelled) return;
        setErrorMsg(err instanceof Error ? err.message : 'Unable to open chapter.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeTab.book, activeTab.chapter, activeTranslationsList]);

  const updateActiveTab = (patch: Partial<ReadingTab>) => {
    setTabs((prev) => prev.map((t) => (t.id === activeTab.id ? { ...t, ...patch } : t)));
    setSelectedVerse(null);
  };

  const addTab = (book = 'Romans', chapter = 8, translation = activeTab.translation) => {
    const id = `tab-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setTabs((prev) => [...prev, { id, book, chapter, translation }]);
    setActiveTabId(id);
    setSelectedVerse(null);
  };

  const closeTab = (id: string) => {
    if (tabs.length <= 1) return;
    const next = tabs.filter((t) => t.id !== id);
    setTabs(next);
    if (activeTabId === id && next[0]) setActiveTabId(next[0].id);
  };

  const stepChapter = (delta: number) => {
    const idx = BOOKS.findIndex((b) => b.name === activeTab.book);
    if (idx < 0) return;
    const nextChap = activeTab.chapter + delta;
    if (nextChap >= 1 && nextChap <= BOOKS[idx].chapters) {
      updateActiveTab({ chapter: nextChap });
    } else if (delta > 0 && idx + 1 < BOOKS.length) {
      updateActiveTab({ book: BOOKS[idx + 1].name, chapter: 1 });
    } else if (delta < 0 && idx - 1 >= 0) {
      updateActiveTab({ book: BOOKS[idx - 1].name, chapter: BOOKS[idx - 1].chapters });
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ref = parseReference(searchInput);
    if (ref) {
      updateActiveTab({ book: ref.book, chapter: ref.chapter });
      if (ref.verse) setSelectedVerse(ref.verse);
      setShowDrawer(false);
      return;
    }
    const hits = searchLoadedScripture(searchInput);
    setSearchHits(hits);
    setDrawerTab('search');
    setShowDrawer(true);
  };

  const primaryData = chapterData[activeTab.translation];
  const primaryVerses = primaryData?.verses || [];
  const midpoint = Math.ceil(primaryVerses.length / 2);

  const toggleCompareTranslation = (id: string) => {
    setCompareTranslations((prev) => {
      if (prev.includes(id)) {
        return prev.length > 2 ? prev.filter((x) => x !== id) : prev;
      }
      return [...prev.slice(-2), id];
    });
  };

  const toggleHighlight = (vNum: number, color: 'gold' | 'crimson' | 'sage' | 'lapis') => {
    const key = `${activeTab.book} ${activeTab.chapter}:${vNum}`;
    setHighlights((prev) => {
      const next = { ...prev };
      if (next[key] === color) delete next[key];
      else next[key] = color;
      return next;
    });
  };

  const toggleBookmark = (vNum: number) => {
    const key = `${activeTab.book} ${activeTab.chapter}:${vNum}`;
    setBookmarks((prev) => (prev.includes(key) ? prev.filter((x) => x !== key) : [key, ...prev]));
  };

  const saveVerseNote = (vNum: number) => {
    const key = `${activeTab.book} ${activeTab.chapter}:${vNum}`;
    setNotes((prev) => {
      const next = { ...prev };
      if (!noteDraft.trim()) delete next[key];
      else next[key] = noteDraft.trim();
      return next;
    });
  };

  const surfaceBtn = parchmentMode
    ? 'bg-[#efe1c2]/90 hover:bg-[#e5d1a7] text-[#3a2614] border-[#b7965d]/50'
    : 'bg-[#211a12] hover:bg-[#2c2218] text-[#e7d7b8] border-[#6e5630]/60';

  const activeSurfaceBtn = parchmentMode
    ? 'bg-[#8b261d] text-[#fdf6e7] border-[#6b1a13]'
    : 'bg-[#d4af37]/20 text-[#f3d478] border-[#d4af37]/60';

  const renderVerse = (v: { verse: number; text: string }, isFirst: boolean) => {
    const key = `${activeTab.book} ${activeTab.chapter}:${v.verse}`;
    const hl = highlights[key];
    const hasNote = Boolean(notes[key]);
    const isBookmarked = bookmarks.includes(key);
    const isSelected = selectedVerse === v.verse;

    return (
      <div
        key={v.verse}
        onClick={() => {
          setSelectedVerse(isSelected ? null : v.verse);
          setNoteDraft(notes[key] || '');
        }}
        className={`group relative rounded-md px-2.5 py-1.5 cursor-pointer transition ${
          hl ? (parchmentMode ? HIGHLIGHT_STYLES[hl].parchment : HIGHLIGHT_STYLES[hl].dark) : ''
        } ${
          isSelected
            ? parchmentMode
              ? 'ring-1 ring-[#8b261d]/50 bg-[#e8d5af]/55'
              : 'ring-1 ring-[#d4af37]/50 bg-[#2a2117]/80'
            : parchmentMode
            ? 'hover:bg-[#ebd9b5]/45'
            : 'hover:bg-[#231b12]/60'
        }`}
      >
        <p
          className={`font-serif text-[16.5px] leading-[1.88] tracking-[0.005em] ${
            isFirst ? 'codex-dropcap' : ''
          }`}
        >
          {!isFirst && (
            <sup
              className={`mr-1.5 text-[11px] font-sans font-bold select-none ${
                parchmentMode ? 'text-[#8b261d]/85' : 'text-[#d4af37]/85'
              }`}
            >
              {v.verse}
            </sup>
          )}
          <span>{v.text}</span>
          {isBookmarked && (
            <Bookmark
              className={`inline-block w-3.5 h-3.5 ml-1.5 -mt-0.5 ${
                parchmentMode ? 'text-[#8b261d] fill-[#8b261d]' : 'text-[#d4af37] fill-[#d4af37]'
              }`}
            />
          )}
          {hasNote && (
            <Feather
              className={`inline-block w-3.5 h-3.5 ml-1 -mt-0.5 ${
                parchmentMode ? 'text-[#6e4f28]' : 'text-[#c9a96e]'
              }`}
            />
          )}
        </p>

        {isSelected && (
          <div
            onClick={(e) => e.stopPropagation()}
            className={`mt-2.5 p-2.5 rounded-lg border text-xs flex flex-col gap-2 ${
              parchmentMode
                ? 'bg-[#faf2e1] border-[#b7965d]/50 text-[#2b1e12]'
                : 'bg-[#120e0a] border-[#6e5630]/60 text-[#ece1cb]'
            }`}
          >
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-semibold mr-1">{key}</span>
              {(['gold', 'crimson', 'sage', 'lapis'] as const).map((c) => (
                <button
                  key={c}
                  onClick={() => toggleHighlight(v.verse, c)}
                  className={`px-2 py-0.5 rounded border text-[11px] ${
                    hl === c ? activeSurfaceBtn : surfaceBtn
                  }`}
                >
                  <Highlighter className="inline w-3 h-3 mr-1" />
                  {HIGHLIGHT_STYLES[c].label}
                </button>
              ))}
              <button
                onClick={() => toggleBookmark(v.verse)}
                className={`px-2 py-0.5 rounded border text-[11px] ${isBookmarked ? activeSurfaceBtn : surfaceBtn}`}
              >
                <Bookmark className="inline w-3 h-3 mr-1" />
                {isBookmarked ? 'Bookmarked' : 'Ribbon Mark'}
              </button>
              <button
                onClick={() => {
                  navigator.clipboard?.writeText(`${key} (${activeTab.translation.toUpperCase()}): "${v.text}"`);
                  setCopiedVerse(v.verse);
                  setTimeout(() => setCopiedVerse(null), 1500);
                }}
                className={`px-2 py-0.5 rounded border text-[11px] ${surfaceBtn}`}
              >
                {copiedVerse === v.verse ? <Check className="inline w-3 h-3 mr-1" /> : <Copy className="inline w-3 h-3 mr-1" />}
                {copiedVerse === v.verse ? 'Copied' : 'Copy'}
              </button>
              <button
                onClick={() =>
                  onAskFellowship(
                    `Examine ${key} (${activeTab.translation.toUpperCase()}): "${v.text}" — provide manuscript/textual context, historical setting, and cross-references.`,
                  )
                }
                className={`px-2.5 py-0.5 rounded border text-[11px] font-semibold ${activeSurfaceBtn}`}
              >
                <MessageSquare className="inline w-3 h-3 mr-1" />
                Ask Fellowship
              </button>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                placeholder="Write margin note (marginalia)..."
                className={`flex-1 px-2.5 py-1 rounded border text-xs bg-transparent ${
                  parchmentMode ? 'border-[#b7965d]/50' : 'border-[#6e5630]/60'
                }`}
              />
              <button
                onClick={() => saveVerseNote(v.verse)}
                className={`px-2.5 py-1 rounded border text-[11px] font-semibold ${surfaceBtn}`}
              >
                Save Margin Note
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Ribbon Bookmark Tabs Bar */}
      <div
        className={`rounded-2xl border p-2.5 flex flex-wrap items-center gap-2 ${
          isDark ? 'bg-[#121622] border-slate-800' : 'bg-[#f4ebd8] border-[#c8ab77]/60'
        }`}
      >
        <div className="flex items-center gap-1.5 flex-wrap flex-1 min-w-0">
          {tabs.map((tab) => {
            const isActive = tab.id === activeTab.id;
            return (
              <div
                key={tab.id}
                onClick={() => setActiveTabId(tab.id)}
                className={`group flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer transition ${
                  isActive ? activeSurfaceBtn : surfaceBtn
                }`}
              >
                <BookOpen className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">
                  {tab.book} {tab.chapter} · {tab.translation.toUpperCase()}
                </span>
                {tabs.length > 1 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      closeTab(tab.id);
                    }}
                    className="opacity-70 hover:opacity-100"
                    title="Close reading tab"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            );
          })}
          <button
            onClick={() => addTab()}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-medium ${surfaceBtn}`}
            title="Open another Scripture tab"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Tab</span>
          </button>
        </div>

        {/* Paper Aesthetic & Compare Toggles */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setShowDrawer((v) => !v)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium ${
              showDrawer ? activeSurfaceBtn : surfaceBtn
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Books &amp; Search</span>
          </button>
          <button
            onClick={() => setCompareMode((v) => !v)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium ${
              compareMode ? activeSurfaceBtn : surfaceBtn
            }`}
          >
            <Columns3 className="w-3.5 h-3.5" />
            <span>Side-by-Side</span>
          </button>
          <button
            onClick={() => setParchmentMode((v) => !v)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium ${surfaceBtn}`}
            title="Toggle Aged Parchment vs. Night Scriptorium"
          >
            {parchmentMode ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
            <span>{parchmentMode ? 'Scriptorium' : 'Parchment'}</span>
          </button>
        </div>
      </div>

      {/* Study Toolbar: Reference Jump, Translation Selector, Chapter Turn */}
      <div
        className={`rounded-2xl border p-3 flex flex-wrap items-center justify-between gap-3 ${
          isDark ? 'bg-[#121622] border-slate-800 text-slate-200' : 'bg-[#faf2e2] border-[#c8ab77]/60 text-[#2b1e12]'
        }`}
      >
        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 flex-1 min-w-[240px] max-w-md">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 opacity-55" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder='Jump ("Rom 8:28", "Ps 23") or search words...'
              className={`w-full pl-9 pr-3 py-1.5 rounded-lg border text-xs sm:text-sm bg-transparent ${
                isDark ? 'border-slate-700' : 'border-[#b7965d]/60'
              }`}
            />
          </div>
          <button type="submit" className={`px-3 py-1.5 rounded-lg border text-xs font-semibold ${activeSurfaceBtn}`}>
            Go
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={activeTab.book}
            onChange={(e) => updateActiveTab({ book: e.target.value, chapter: 1 })}
            className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold ${surfaceBtn}`}
          >
            {BOOKS.map((b) => (
              <option key={b.id} value={b.name}>
                {b.name} ({b.testament})
              </option>
            ))}
          </select>

          <select
            value={activeTab.chapter}
            onChange={(e) => updateActiveTab({ chapter: Number(e.target.value) })}
            className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold ${surfaceBtn}`}
          >
            {Array.from({ length: currentBookMeta.chapters }, (_, i) => i + 1).map((c) => (
              <option key={c} value={c}>
                Ch. {c}
              </option>
            ))}
          </select>

          <select
            value={activeTab.translation}
            onChange={(e) => updateActiveTab({ translation: e.target.value })}
            className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold ${surfaceBtn}`}
          >
            {TRANSLATIONS.map((tr) => (
              <option key={tr.id} value={tr.id}>
                {tr.abbr} — {tr.name}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1">
            <button
              onClick={() => stepChapter(-1)}
              className={`p-1.5 rounded-lg border ${surfaceBtn}`}
              title="Previous page / chapter"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => stepChapter(1)}
              className={`p-1.5 rounded-lg border ${surfaceBtn}`}
              title="Next page / chapter"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Parallel Translation Picker (when Side-by-Side active) */}
      {compareMode && (
        <div
          className={`rounded-xl border px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs ${
            isDark ? 'bg-[#121622] border-slate-800 text-slate-200' : 'bg-[#faf2e2] border-[#c8ab77]/60 text-[#2b1e12]'
          }`}
        >
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-semibold mr-1">Parallel Columns (up to 3):</span>
            {TRANSLATIONS.map((tr) => {
              const active = activeTranslationsList.includes(tr.id);
              return (
                <button
                  key={tr.id}
                  onClick={() => toggleCompareTranslation(tr.id)}
                  className={`px-2.5 py-1 rounded-md border font-medium transition ${
                    active ? activeSurfaceBtn : surfaceBtn
                  }`}
                >
                  {tr.abbr}
                </button>
              );
            })}
          </div>
          <label className="flex items-center gap-1.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={highlightVariance}
              onChange={(e) => setHighlightVariance(e.target.checked)}
            />
            <Sparkles className="w-3.5 h-3.5" />
            <span>Highlight translation variance</span>
          </label>
        </div>
      )}

      {/* Optional Study Drawer (66 Books / Concordance Search / Bookmarks & Marginalia) */}
      {showDrawer && (
        <div
          className={`rounded-2xl border p-4 space-y-3 ${
            isDark ? 'bg-[#121622] border-slate-800 text-slate-200' : 'bg-[#faf2e2] border-[#c8ab77]/70 text-[#2b1e12]'
          }`}
        >
          <div className="flex items-center justify-between gap-2 border-b pb-2 border-current/15">
            <div className="flex items-center gap-2">
              {(['books', 'search', 'notes'] as const).map((dt) => (
                <button
                  key={dt}
                  onClick={() => setDrawerTab(dt)}
                  className={`px-3 py-1 rounded-lg border text-xs font-semibold capitalize ${
                    drawerTab === dt ? activeSurfaceBtn : surfaceBtn
                  }`}
                >
                  {dt === 'books' ? '66-Book Index' : dt === 'search' ? `Concordance (${searchHits.length})` : `Bookmarks & Notes`}
                </button>
              ))}
            </div>
            <button onClick={() => setShowDrawer(false)} className={`p-1 rounded border ${surfaceBtn}`}>
              <X className="w-4 h-4" />
            </button>
          </div>

          {drawerTab === 'books' && (
            <div className="space-y-3">
              <div className="flex items-center gap-1.5 text-xs">
                {(['ALL', 'OT', 'NT'] as const).map((tf) => (
                  <button
                    key={tf}
                    onClick={() => setTestamentFilter(tf)}
                    className={`px-2.5 py-1 rounded border font-semibold ${
                      testamentFilter === tf ? activeSurfaceBtn : surfaceBtn
                    }`}
                  >
                    {tf === 'ALL' ? 'All 66 Books' : tf === 'OT' ? 'Old Testament (39)' : 'New Testament (27)'}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-1.5 max-h-56 overflow-y-auto pr-1">
                {BOOKS.filter((b) => testamentFilter === 'ALL' || b.testament === testamentFilter).map((b) => (
                  <button
                    key={b.id}
                    onClick={() => {
                      updateActiveTab({ book: b.name, chapter: 1 });
                      setShowDrawer(false);
                    }}
                    className={`text-left px-2.5 py-1.5 rounded-lg border text-xs truncate ${
                      b.name === activeTab.book ? activeSurfaceBtn : surfaceBtn
                    }`}
                  >
                    {b.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {drawerTab === 'search' && (
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {searchHits.length === 0 ? (
                <p className="text-xs opacity-75">
                  Search any word or phrase in the box above (scans cached &amp; built-in chapters; open chapters cache automatically for full concordance search).
                </p>
              ) : (
                searchHits.map((hit, idx) => (
                  <button
                    key={`${hit.book}-${hit.chapter}-${hit.verse}-${idx}`}
                    onClick={() => {
                      updateActiveTab({ book: hit.book, chapter: hit.chapter, translation: hit.translation });
                      setSelectedVerse(hit.verse);
                      setShowDrawer(false);
                    }}
                    className={`w-full text-left p-2.5 rounded-lg border text-xs ${surfaceBtn}`}
                  >
                    <span className="font-bold">
                      {hit.book} {hit.chapter}:{hit.verse} ({hit.translation.toUpperCase()})
                    </span>
                    <p className="mt-0.5 opacity-90">{hit.text}</p>
                  </button>
                ))
              )}
            </div>
          )}

          {drawerTab === 'notes' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div>
                <h4 className="font-bold mb-1.5">Ribbon Bookmarks ({bookmarks.length})</h4>
                <div className="flex flex-wrap gap-1.5">
                  {bookmarks.map((bm) => (
                    <button
                      key={bm}
                      onClick={() => {
                        const ref = parseReference(bm);
                        if (ref) {
                          updateActiveTab({ book: ref.book, chapter: ref.chapter });
                          if (ref.verse) setSelectedVerse(ref.verse);
                          setShowDrawer(false);
                        }
                      }}
                      className={`px-2.5 py-1 rounded border ${surfaceBtn}`}
                    >
                      {bm}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="font-bold mb-1.5">Marginalia Notes ({Object.keys(notes).length})</h4>
                <div className="space-y-1.5 max-h-40 overflow-y-auto">
                  {Object.entries(notes).map(([refStr, txt]) => (
                    <div key={refStr} className={`p-2 rounded border ${surfaceBtn}`}>
                      <span className="font-bold">{refStr}: </span>
                      <span>{txt}</span>
                    </div>
                  ))}
                  {Object.keys(notes).length === 0 && <p className="opacity-70">Click any verse in the codex to write a margin note.</p>}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* THE OPEN BOOK CODEX SURFACE */}
      <div
        key={`${activeTab.book}-${activeTab.chapter}-${compareMode}`}
        className={`codex-leaf-enter relative rounded-2xl border overflow-hidden transition-colors ${
          parchmentMode
            ? 'codex-book-parchment border-[#b89558]/70'
            : 'codex-book-scriptorium border-[#6e5630]/60'
        }`}
      >
        {/* Running Codex Header (like a printed leaf folio) */}
        <div
          className={`px-6 sm:px-10 py-4 border-b flex flex-wrap items-center justify-between gap-2 ${
            parchmentMode ? 'border-[#b7965d]/40' : 'border-[#6e5630]/40'
          }`}
        >
          <div className="flex items-baseline gap-3">
            <span
              className={`text-[11px] uppercase tracking-[0.22em] font-semibold ${
                parchmentMode ? 'text-[#8b261d]' : 'text-[#d4af37]'
              }`}
            >
              {currentBookMeta.testament === 'OT' ? 'Old Testament' : 'New Testament'}
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight">
              {activeTab.book} {activeTab.chapter}
            </h2>
          </div>

          <div className="flex items-center gap-2 text-xs opacity-80">
            <span>
              {TRANSLATIONS.find((t) => t.id === activeTab.translation)?.name || activeTab.translation.toUpperCase()}
            </span>
            {primaryData && (
              <span
                className={`px-2 py-0.5 rounded-full border text-[10px] font-semibold uppercase tracking-wider ${
                  parchmentMode ? 'border-[#8b261d]/40 text-[#8b261d]' : 'border-[#d4af37]/40 text-[#d4af37]'
                }`}
              >
                {primaryData.source === 'live' ? 'Open Bible Live' : primaryData.source === 'cached' ? 'Cached Leaf' : 'Offline Seed'}
              </span>
            )}
          </div>
        </div>

        {/* Codex Body */}
        <div className="p-6 sm:p-10">
          {loading && (
            <div className="py-16 text-center font-serif italic opacity-75">
              Turning to {activeTab.book} {activeTab.chapter}…
            </div>
          )}

          {!loading && errorMsg && (
            <div className="py-12 text-center space-y-2">
              <p className="font-serif text-base font-semibold">{errorMsg}</p>
              <p className="text-xs opacity-75">
                Offline built-in chapters are available immediately for Genesis 1, Psalms 23, and John 1.
              </p>
            </div>
          )}

          {!loading && !errorMsg && !compareMode && primaryVerses.length > 0 && (
            <div className="relative grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
              {/* Subtle Center Spine Gutter on Desktop Two-Page Spread */}
              <div className="hidden lg:block codex-spine-gutter absolute inset-y-0 left-1/2 -translate-x-1/2 w-10 pointer-events-none" />
              <div className="space-y-1.5">
                {primaryVerses.slice(0, midpoint).map((v, idx) => renderVerse(v, idx === 0 && v.verse === 1))}
              </div>
              <div className="space-y-1.5">
                {primaryVerses.slice(midpoint).map((v) => renderVerse(v, false))}
              </div>
            </div>
          )}

          {!loading && !errorMsg && compareMode && primaryVerses.length > 0 && (
            <div className="space-y-3">
              {/* Parallel Column Headers */}
              <div
                className={`grid gap-4 pb-2 border-b font-serif font-bold text-sm ${
                  parchmentMode ? 'border-[#b7965d]/45 text-[#8b261d]' : 'border-[#6e5630]/45 text-[#d4af37]'
                }`}
                style={{ gridTemplateColumns: `repeat(${activeTranslationsList.length}, minmax(0, 1fr))` }}
              >
                {activeTranslationsList.map((tr) => {
                  const meta = TRANSLATIONS.find((t) => t.id === tr);
                  return (
                    <div key={tr}>
                      {meta?.abbr || tr.toUpperCase()} · <span className="font-normal opacity-80">{meta?.name}</span>
                    </div>
                  );
                })}
              </div>

              {primaryVerses.map((pv) => {
                const rowTexts = activeTranslationsList.map(
                  (tr) => chapterData[tr]?.verses.find((x) => x.verse === pv.verse)?.text || '—',
                );
                const wordSets = rowTexts.map(tokenizeWords);
                const shared = new Set(
                  [...(wordSets[0] || [])].filter((w) => wordSets.every((s) => s.has(w))),
                );

                return (
                  <div
                    key={pv.verse}
                    className={`grid gap-4 py-2.5 border-b ${
                      parchmentMode ? 'border-[#b7965d]/20' : 'border-[#6e5630]/20'
                    }`}
                    style={{ gridTemplateColumns: `repeat(${activeTranslationsList.length}, minmax(0, 1fr))` }}
                  >
                    {rowTexts.map((txt, colIdx) => (
                      <div key={colIdx} className="font-serif text-[15.5px] leading-[1.8]">
                        <sup
                          className={`mr-1.5 text-[11px] font-sans font-bold ${
                            parchmentMode ? 'text-[#8b261d]' : 'text-[#d4af37]'
                          }`}
                        >
                          {pv.verse}
                        </sup>
                        {!highlightVariance ? (
                          <span>{txt}</span>
                        ) : (
                          <span>
                            {txt.split(/(\s+)/).map((tok, tIdx) => {
                              const clean = tok.toLowerCase().replace(/[^a-z0-9]/g, '');
                              const differs = clean.length > 3 && !shared.has(clean);
                              return differs ? (
                                <span
                                  key={tIdx}
                                  className={
                                    parchmentMode
                                      ? 'underline decoration-[#8b261d]/45 decoration-dotted underline-offset-4'
                                      : 'underline decoration-[#d4af37]/50 decoration-dotted underline-offset-4'
                                  }
                                >
                                  {tok}
                                </span>
                              ) : (
                                <React.Fragment key={tIdx}>{tok}</React.Fragment>
                              );
                            })}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Codex Folio Footer */}
        <div
          className={`px-6 sm:px-10 py-3 border-t flex items-center justify-between text-xs ${
            parchmentMode ? 'border-[#b7965d]/40 text-[#5e4327]' : 'border-[#6e5630]/40 text-[#b8a586]'
          }`}
        >
          <button onClick={() => stepChapter(-1)} className="hover:underline flex items-center gap-1">
            <ChevronLeft className="w-3.5 h-3.5" /> Previous Leaf
          </button>
          <span className="font-serif italic">
            {activeTab.book} · Chapter {activeTab.chapter} of {currentBookMeta.chapters}
          </span>
          <button onClick={() => stepChapter(1)} className="hover:underline flex items-center gap-1">
            Turn Leaf <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
