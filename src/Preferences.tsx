import { useCallback, useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Settings2, Square, Volume2, X } from 'lucide-react';
import type { Depth } from './fellowshipClient';

// ------------------------------------------------------------------ prefs
export type Translation = 'WEB' | 'KJV' | 'ESV' | 'NET' | 'SBLGNT/OSHB';
export type Lens = 'balanced' | 'historical-grammatical' | 'patristic' | 'reformed' | 'catholic' | 'jewish-tanakh';
export type BackendMode = 'auto' | 'offline';
export type CitationFormat = 'markdown' | 'sbl' | 'chicago' | 'bibtex';

export interface Prefs {
  textSize: 0 | 1 | 2 | 3;
  highContrast: boolean;
  readableFont: boolean;
  reduceMotion: boolean;
  autoRead: boolean;
  voiceURI: string;
  rate: number;
  pitch: number;
  depth: Depth;
  translation: Translation;
  lens: Lens;
  backendMode: BackendMode;
  preferredModel: string;
  citationFormat: CitationFormat;
}
const DEFAULTS: Prefs = {
  textSize: 0, highContrast: false, readableFont: false, reduceMotion: false,
  autoRead: false, voiceURI: '', rate: 1, pitch: 1, depth: 'standard',
  translation: 'WEB', lens: 'balanced', backendMode: 'auto', preferredModel: '', citationFormat: 'sbl',
};
const KEY = 'btw-prefs-v1';

export function usePrefs() {
  const [prefs, setPrefs] = useState<Prefs>(() => {
    try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }; } catch { return DEFAULTS; }
  });
  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(prefs));
    const root = document.documentElement;
    root.style.fontSize = ['100%', '112.5%', '125%', '140%'][prefs.textSize];
    root.classList.toggle('pref-contrast', prefs.highContrast);
    root.classList.toggle('pref-readable', prefs.readableFont);
    root.classList.toggle('pref-calm', prefs.reduceMotion);
  }, [prefs]);
  const update = useCallback((p: Partial<Prefs>) => setPrefs((old) => ({ ...old, ...p })), []);
  return { prefs, update };
}

// ------------------------------------------------------------------ speech out
// Turn markdown and citation tags into something pleasant to hear.
export function speakable(md: string): string {
  return md
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/\[L:[a-z0-9_]+\]/g, '')
    .replace(/\[(Consensus|Debated|Minority)\]/g, '($1)')
    .replace(/[#*_`>|]/g, '')
    .replace(/\b([123]) (Samuel|Kings|Chronicles|Corinthians|Thessalonians|Timothy|Peter|John|Maccabees)\b/g,
      (_, n, b) => `${['', 'First', 'Second', 'Third'][Number(n)]} ${b}`)
    .replace(/(\d+):(\d+)[-–](\d+)/g, 'chapter $1, verses $2 to $3')
    .replace(/(\d+):(\d+)/g, 'chapter $1, verse $2')
    .replace(/\bBCE\b/g, 'B C E').replace(/\bCE\b/g, 'C E')
    .replace(/\s+/g, ' ')
    .trim();
}

export function useVoices() {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  useEffect(() => {
    if (!('speechSynthesis' in window)) return;
    const load = () => setVoices(speechSynthesis.getVoices().filter((v) => v.lang.startsWith('en')));
    load();
    speechSynthesis.addEventListener('voiceschanged', load);
    return () => speechSynthesis.removeEventListener('voiceschanged', load);
  }, []);
  return voices;
}

export function useSpeaker(prefs: Prefs) {
  const voices = useVoices();
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  const stop = useCallback(() => { if (supported) speechSynthesis.cancel(); setSpeakingId(null); }, [supported]);

  const speak = useCallback((id: string, text: string) => {
    if (!supported) return;
    speechSynthesis.cancel();
    // Long answers are spoken in sentence-sized pieces; some engines stop
    // silently on very long utterances.
    const parts = speakable(text).match(/[^.!?]+[.!?]*\s*/g) ?? [];
    const voice = voices.find((v) => v.voiceURI === prefs.voiceURI) ?? voices.find((v) => v.localService) ?? voices[0];
    parts.forEach((part, i) => {
      const u = new SpeechSynthesisUtterance(part);
      if (voice) u.voice = voice;
      u.rate = prefs.rate; u.pitch = prefs.pitch;
      if (i === parts.length - 1) u.onend = () => setSpeakingId(null);
      speechSynthesis.speak(u);
    });
    setSpeakingId(id);
  }, [supported, voices, prefs.voiceURI, prefs.rate, prefs.pitch]);

  useEffect(() => stop, [stop]);
  return { supported, voices, speak, stop, speakingId };
}

export function ListenButton({ id, text, speaker, isDark }: { id: string; text: string; speaker: ReturnType<typeof useSpeaker>; isDark: boolean }) {
  if (!speaker.supported) return null;
  const on = speaker.speakingId === id;
  return (
    <button
      type="button"
      onClick={() => (on ? speaker.stop() : speaker.speak(id, text))}
      aria-pressed={on}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs border transition ${
        isDark ? 'border-slate-700 text-slate-400 hover:text-slate-200' : 'border-[#8B5E34]/20 text-[#6B5B4B] hover:text-[#231d16]'
      }`}
    >
      {on ? <Square className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
      <span>{on ? 'Stop' : 'Listen'}</span>
    </button>
  );
}

// ------------------------------------------------------------------ speech in
type Recognition = { start(): void; stop(): void; lang: string; interimResults: boolean; continuous: boolean;
  onresult: ((e: any) => void) | null; onend: (() => void) | null; onerror: ((e: any) => void) | null };

export function MicButton({ onText, isDark }: { onText: (t: string) => void; isDark: boolean }) {
  const Ctor = (window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition;
  const rec = useRef<Recognition | null>(null);
  const [on, setOn] = useState(false);
  if (!Ctor) return null;

  const toggle = () => {
    if (on) { rec.current?.stop(); return; }
    const r: Recognition = new Ctor();
    r.lang = 'en-US'; r.interimResults = true; r.continuous = false;
    r.onresult = (e) => onText(Array.from(e.results as ArrayLike<any>).map((x) => x[0].transcript).join(' '));
    r.onend = () => setOn(false);
    r.onerror = () => setOn(false);
    rec.current = r;
    r.start();
    setOn(true);
  };
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={on}
      aria-label={on ? 'Stop dictation' : 'Ask by voice'}
      title={on ? 'Listening… click to stop' : 'Ask by voice'}
      className={`p-2.5 rounded-xl border transition ${
        on ? 'bg-red-500/20 border-red-400/60 text-red-300 animate-pulse'
          : isDark ? 'border-slate-700 text-slate-300 hover:text-[#D4AF37]' : 'border-[#8B5E34]/25 text-[#7C3F11] hover:bg-[#8B5E34]/10'
      }`}
    >
      {on ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
    </button>
  );
}

// ------------------------------------------------------------------ panel
export function SettingsButton({ onClick, isDark }: { onClick: () => void; isDark: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Reading and voice settings"
      title="Reading and voice settings"
      className={`p-2 rounded-lg border transition ${
        isDark ? 'bg-[#161b28] border-slate-700 text-[#D4AF37] hover:border-[#D4AF37]/50'
          : 'bg-[#F5EFE4] border-[#8B5E34]/25 text-[#7C3F11] hover:border-[#7C3F11]'
      }`}
    >
      <Settings2 className="w-4 h-4" />
    </button>
  );
}

export function SettingsPanel({ open, onClose, prefs, update, speaker, isDark }: {
  open: boolean; onClose: () => void; prefs: Prefs; update: (p: Partial<Prefs>) => void;
  speaker: ReturnType<typeof useSpeaker>; isDark: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [open, onClose]);
  if (!open) return null;

  const panel = isDark ? 'bg-[#121726] border-slate-700 text-slate-200' : 'bg-[#FFFDF9] border-[#8B5E34]/30 text-[#231d16]';
  const muted = isDark ? 'text-slate-400' : 'text-[#5c4a36]';
  const chip = (active: boolean) => `px-3 py-1.5 rounded-lg border text-sm transition ${
    active ? 'bg-[#D4AF37] border-[#D4AF37] text-[#1a1408] font-semibold'
      : isDark ? 'border-slate-700 hover:border-[#D4AF37]/60' : 'border-[#8B5E34]/30 hover:border-[#7C3F11]'}`;
  const Toggle = ({ label, hint, k }: { label: string; hint: string; k: 'highContrast' | 'readableFont' | 'reduceMotion' | 'autoRead' }) => (
    <label className="flex items-start justify-between gap-4 py-2 cursor-pointer">
      <span><span className="block text-sm font-medium">{label}</span><span className={`block text-xs ${muted}`}>{hint}</span></span>
      <input type="checkbox" className="mt-1 h-5 w-5 accent-[#D4AF37]" checked={prefs[k]} onChange={(e) => update({ [k]: e.target.checked })} />
    </label>
  );

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label="Reading and voice settings"
        className={`h-full w-full max-w-md overflow-y-auto border-l p-6 space-y-6 ${panel}`} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-2xl font-bold">Reading & Voice</h2>
          <button onClick={onClose} aria-label="Close settings" className="p-2 rounded-lg hover:bg-white/10"><X className="w-5 h-5" /></button>
        </div>

        <section>
          <h3 className="text-xs font-bold uppercase tracking-wider mb-2 text-[#D4AF37]">Answers</h3>
          <p className={`text-xs mb-2 ${muted}`}>How much detail the fellowship gives. In depth uses the larger reasoning model and takes longer.</p>
          <div className="flex gap-2" role="radiogroup" aria-label="Answer depth">
            {(['brief', 'standard', 'deep'] as Depth[]).map((d) => (
              <button key={d} role="radio" aria-checked={prefs.depth === d} className={chip(prefs.depth === d)} onClick={() => update({ depth: d })}>
                {d === 'brief' ? 'Brief' : d === 'standard' ? 'Standard' : 'In depth'}
              </button>
            ))}
          </div>
        </section>

        <section>
          <h3 className="text-xs font-bold uppercase tracking-wider mb-2 text-[#D4AF37]">Text size</h3>
          <div className="flex gap-2" role="radiogroup" aria-label="Text size">
            {(['A', 'A+', 'A++', 'A+++'] as const).map((l, i) => (
              <button key={l} role="radio" aria-checked={prefs.textSize === i} className={chip(prefs.textSize === i)}
                onClick={() => update({ textSize: i as Prefs['textSize'] })}>{l}</button>
            ))}
          </div>
        </section>

        <section className="divide-y divide-white/5">
          <h3 className="text-xs font-bold uppercase tracking-wider mb-1 text-[#D4AF37]">Comfort</h3>
          <Toggle k="highContrast" label="High contrast" hint="Stronger text and borders for easier reading." />
          <Toggle k="readableFont" label="Readable font" hint="Plainer letters with more spacing, helpful for dyslexia." />
          <Toggle k="reduceMotion" label="Reduce motion" hint="Turns off animations and transitions." />
        </section>

        <section className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#D4AF37]">Voice</h3>
          {!speaker.supported ? (
            <p className={`text-sm ${muted}`}>This browser cannot read aloud.</p>
          ) : (
            <>
              <Toggle k="autoRead" label="Read answers aloud automatically" hint="Each new answer is spoken as it arrives." />
              <label className="block text-sm">
                <span className="font-medium">Reading voice</span>
                <select value={prefs.voiceURI} onChange={(e) => update({ voiceURI: e.target.value })}
                  className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm ${isDark ? 'bg-[#0d111c] border-slate-700' : 'bg-white border-[#8B5E34]/30'}`}>
                  <option value="">Default voice on this device</option>
                  {speaker.voices.map((v) => (
                    <option key={v.voiceURI} value={v.voiceURI}>{v.name} ({v.lang}){v.localService ? '' : ' · online'}</option>
                  ))}
                </select>
              </label>
              <label className="block text-sm">
                <span className="font-medium">Speed: {prefs.rate.toFixed(1)}×</span>
                <input type="range" min={0.6} max={1.6} step={0.1} value={prefs.rate} onChange={(e) => update({ rate: Number(e.target.value) })} className="w-full accent-[#D4AF37]" />
              </label>
              <label className="block text-sm">
                <span className="font-medium">Pitch: {prefs.pitch.toFixed(1)}</span>
                <input type="range" min={0.6} max={1.4} step={0.1} value={prefs.pitch} onChange={(e) => update({ pitch: Number(e.target.value) })} className="w-full accent-[#D4AF37]" />
              </label>
              <button className={chip(false)} onClick={() => speaker.speak('sample', 'In the beginning God created the heavens and the earth. Genesis 1:1.')}>
                Play a sample
              </button>
              <p className={`text-xs ${muted}`}>
                Voices marked "online" are processed by the browser maker's servers; the others stay on this device.
                Asking by voice uses the browser's speech service: Safari can transcribe on the device, while Chrome sends the audio to Google.
              </p>
            </>
          )}
        </section>

        <section className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#D4AF37]">Scholarship &amp; AI Engine</h3>
          <label className="block text-sm">
            <span className="font-medium">Preferred Bible translation</span>
            <select value={prefs.translation} onChange={(e) => update({ translation: e.target.value as Translation })}
              className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm ${isDark ? 'bg-[#0d111c] border-slate-700' : 'bg-white border-[#8B5E34]/30'}`}>
              <option value="WEB">World English Bible (WEB · open)</option>
              <option value="KJV">King James Version (KJV · open)</option>
              <option value="NET">NET Bible (Translators&apos; Notes)</option>
              <option value="ESV">English Standard Version (ESV)</option>
              <option value="SBLGNT/OSHB">Original Languages (SBLGNT / Hebrew OSHB)</option>
            </select>
          </label>
          <label className="block text-sm">
            <span className="font-medium">Hermeneutical lens</span>
            <select value={prefs.lens} onChange={(e) => update({ lens: e.target.value as Lens })}
              className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm ${isDark ? 'bg-[#0d111c] border-slate-700' : 'bg-white border-[#8B5E34]/30'}`}>
              <option value="balanced">Balanced scholarly consensus (default)</option>
              <option value="historical-grammatical">Historical-Grammatical</option>
              <option value="patristic">Patristic &amp; Early Church</option>
              <option value="reformed">Reformed / Systematic</option>
              <option value="catholic">Catholic / Deuterocanon-inclusive</option>
              <option value="jewish-tanakh">Second Temple &amp; Jewish Tanakh context</option>
            </select>
          </label>
          <label className="block text-sm">
            <span className="font-medium">AI engine &amp; privacy mode</span>
            <select value={prefs.backendMode} onChange={(e) => update({ backendMode: e.target.value as BackendMode })}
              className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm ${isDark ? 'bg-[#0d111c] border-slate-700' : 'bg-white border-[#8B5E34]/30'}`}>
              <option value="auto">Local Quantized AI (Ollama on device) + Guards</option>
              <option value="offline">Strict Offline Guard-Only (zero model inference)</option>
            </select>
          </label>
          <label className="block text-sm">
            <span className="font-medium">Preferred local quantized model</span>
            <select value={prefs.preferredModel} onChange={(e) => update({ preferredModel: e.target.value })}
              className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm ${isDark ? 'bg-[#0d111c] border-slate-700' : 'bg-white border-[#8B5E34]/30'}`}>
              <option value="">Automatic tier selection (recommended)</option>
              <option value="qwen3:4b">Qwen 3 4B (Q4_K_M · ~2.6 GB · multilingual &amp; citations)</option>
              <option value="phi4-mini">Phi-4 Mini 3.8B (Q4_K_M · ~2.5 GB · low-RAM reasoning)</option>
              <option value="llama3.2:1b">Llama 3.2 1B (Q4_K_M · ~1.3 GB · ultra-light instant)</option>
              <option value="xoras-golden:latest">XORAS Golden (4.7 GB · local council)</option>
              <option value="qwen2.5-coder:14b">Qwen 2.5 14B (9.0 GB · deep reasoning)</option>
            </select>
          </label>
          <label className="block text-sm">
            <span className="font-medium">Citation export style</span>
            <select value={prefs.citationFormat} onChange={(e) => update({ citationFormat: e.target.value as CitationFormat })}
              className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm ${isDark ? 'bg-[#0d111c] border-slate-700' : 'bg-white border-[#8B5E34]/30'}`}>
              <option value="sbl">SBL Handbook of Style (biblical studies)</option>
              <option value="chicago">Chicago Notes &amp; Bibliography</option>
              <option value="bibtex">BibTeX (.bib)</option>
              <option value="markdown">Markdown ([L:id])</option>
            </select>
          </label>
        </section>

        <button className={chip(false)} onClick={() => update({ ...DEFAULTS })}>Restore defaults</button>
      </div>
    </div>
  );
}
