import { useState } from 'react';
import { MessageSquare, Send, X, Sparkles } from 'lucide-react';
import { MicButton } from './Preferences';
import team from '../functions/src/team.json';

export function FloatingFellowshipBar({
  isDark,
  isGenerating,
  selectedSpecialist,
  onSelectSpecialist,
  onAsk,
}: {
  isDark: boolean;
  isGenerating: boolean;
  selectedSpecialist: string;
  onSelectSpecialist: (key: string) => void;
  onAsk: (prompt: string, specialist?: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState('');

  const submit = () => {
    const q = draft.trim();
    if (!q || isGenerating) return;
    setDraft('');
    setOpen(false);
    onAsk(q, selectedSpecialist || undefined);
  };

  if (!open) {
    return (
      <div className="fixed bottom-5 right-5 z-40">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Speak to the Research Fellowship"
          className="codex-3d-pill inline-flex items-center gap-2.5 px-4 py-3 rounded-full font-semibold text-sm shadow-2xl border bg-gradient-to-r from-[#f6dc8c] to-[#d4af37] text-[#140f05] border-[#ffe9a8]"
        >
          <MessageSquare className="w-4 h-4" />
          <span>Speak to Fellowship</span>
          <Sparkles className="w-3.5 h-3.5 opacity-80" />
        </button>
      </div>
    );
  }

  return (
    <div
      role="dialog"
      aria-label="Quick ask the Research Fellowship"
      className={`fixed bottom-5 right-5 z-40 w-[calc(100vw-2.5rem)] max-w-md rounded-2xl border p-4 shadow-2xl backdrop-blur-xl ${
        isDark
          ? 'bg-[#101626]/95 border-[#D4AF37]/40 text-slate-100'
          : 'bg-[#FFFDF9]/95 border-[#8B5E34]/35 text-[#231d16]'
      }`}
    >
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-[#D4AF37]" />
          <span className="text-sm font-bold">Speak to the Research Fellowship</span>
        </div>
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close quick fellowship chat"
          className="p-1 rounded-lg hover:bg-white/10"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <label className="block text-xs mb-2">
        <span className={isDark ? 'text-slate-400' : 'text-[#5c4a36]'}>Route to specialist</span>
        <select
          value={selectedSpecialist}
          onChange={(e) => onSelectSpecialist(e.target.value)}
          className={`mt-1 w-full rounded-lg border px-2.5 py-1.5 text-xs ${
            isDark ? 'bg-[#0b0f19] border-slate-700 text-slate-200' : 'bg-white border-[#8B5E34]/30 text-[#231d16]'
          }`}
        >
          <option value="">Senior Research Fellow (Auto-route all 10 specialists)</option>
          {team.agents
            .filter((a) => a.kind === 'specialist')
            .map((a) => (
              <option key={a.key} value={a.key}>
                {a.name} ({a.id})
              </option>
            ))}
        </select>
      </label>

      <div className="flex items-center gap-2 mt-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') submit();
          }}
          placeholder="Ask any Scripture, history, or apologetics question…"
          className={`flex-1 rounded-xl border px-3 py-2 text-sm outline-none ${
            isDark
              ? 'bg-[#0b0f19] border-slate-700 text-slate-100 placeholder-slate-500 focus:border-[#D4AF37]'
              : 'bg-white border-[#8B5E34]/30 text-[#231d16] placeholder-[#8B7B6B] focus:border-[#7C3F11]'
          }`}
          autoFocus
        />
        <MicButton
          isDark={isDark}
          onText={(spoken) => setDraft((prev) => (prev ? `${prev} ${spoken}` : spoken))}
        />
        <button
          type="button"
          onClick={submit}
          disabled={!draft.trim() || isGenerating}
          aria-label="Send to Fellowship"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold bg-[#D4AF37] text-[#140f05] hover:bg-[#e5c354] disabled:opacity-40 transition"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
