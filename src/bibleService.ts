/**
 * Open Bible Clean Source Service
 * Uses public-domain / CC0 open translations via bible-api.com with
 * localStorage chapter caching and built-in offline fallback chapters.
 */

export interface BibleBook {
  id: string;
  name: string;
  abbr: string;
  testament: 'OT' | 'NT';
  chapters: number;
}

export interface BibleTranslation {
  id: string;
  abbr: string;
  name: string;
  year: string;
  tradition: string;
  license: string;
}

export interface BibleVerse {
  verse: number;
  text: string;
}

export interface BibleChapterResult {
  book: string;
  chapter: number;
  translation: string;
  verses: BibleVerse[];
  source: 'live' | 'cached' | 'offline-seed';
  note?: string;
}

export const TRANSLATIONS: BibleTranslation[] = [
  { id: 'kjv', abbr: 'KJV', name: 'King James Version', year: '1611 / 1769', tradition: 'Formal / Textus Receptus', license: 'Public Domain' },
  { id: 'web', abbr: 'WEB', name: 'World English Bible', year: '2000', tradition: 'Modern Ecumenical', license: 'Public Domain' },
  { id: 'asv', abbr: 'ASV', name: 'American Standard Version', year: '1901', tradition: 'Literal / Critical', license: 'Public Domain' },
  { id: 'ylt', abbr: 'YLT', name: "Young's Literal Translation", year: '1898', tradition: 'Ultra-Literal Tense', license: 'Public Domain' },
  { id: 'bbe', abbr: 'BBE', name: 'Bible in Basic English', year: '1965', tradition: 'Plain English (1,000 words)', license: 'Public Domain' },
  { id: 'darby', abbr: 'DBY', name: 'Darby Translation', year: '1890', tradition: 'Literal Study', license: 'Public Domain' },
  { id: 'oeb-us', abbr: 'OEB', name: 'Open English Bible (US)', year: '2020', tradition: 'Open Modern', license: 'CC0 Public Domain' },
  { id: 'clementine', abbr: 'VUL', name: 'Clementine Latin Vulgate', year: '1592', tradition: 'Latin Ecclesiastical', license: 'Public Domain' },
];

export const BOOKS: BibleBook[] = [
  { id: 'genesis', name: 'Genesis', abbr: 'Gen', testament: 'OT', chapters: 50 },
  { id: 'exodus', name: 'Exodus', abbr: 'Exod', testament: 'OT', chapters: 40 },
  { id: 'leviticus', name: 'Leviticus', abbr: 'Lev', testament: 'OT', chapters: 27 },
  { id: 'numbers', name: 'Numbers', abbr: 'Num', testament: 'OT', chapters: 36 },
  { id: 'deuteronomy', name: 'Deuteronomy', abbr: 'Deut', testament: 'OT', chapters: 34 },
  { id: 'joshua', name: 'Joshua', abbr: 'Josh', testament: 'OT', chapters: 24 },
  { id: 'judges', name: 'Judges', abbr: 'Judg', testament: 'OT', chapters: 21 },
  { id: 'ruth', name: 'Ruth', abbr: 'Ruth', testament: 'OT', chapters: 4 },
  { id: '1samuel', name: '1 Samuel', abbr: '1 Sam', testament: 'OT', chapters: 31 },
  { id: '2samuel', name: '2 Samuel', abbr: '2 Sam', testament: 'OT', chapters: 24 },
  { id: '1kings', name: '1 Kings', abbr: '1 Kgs', testament: 'OT', chapters: 22 },
  { id: '2kings', name: '2 Kings', abbr: '2 Kgs', testament: 'OT', chapters: 25 },
  { id: '1chronicles', name: '1 Chronicles', abbr: '1 Chr', testament: 'OT', chapters: 29 },
  { id: '2chronicles', name: '2 Chronicles', abbr: '2 Chr', testament: 'OT', chapters: 36 },
  { id: 'ezra', name: 'Ezra', abbr: 'Ezra', testament: 'OT', chapters: 10 },
  { id: 'nehemiah', name: 'Nehemiah', abbr: 'Neh', testament: 'OT', chapters: 13 },
  { id: 'esther', name: 'Esther', abbr: 'Esth', testament: 'OT', chapters: 10 },
  { id: 'job', name: 'Job', abbr: 'Job', testament: 'OT', chapters: 42 },
  { id: 'psalms', name: 'Psalms', abbr: 'Ps', testament: 'OT', chapters: 150 },
  { id: 'proverbs', name: 'Proverbs', abbr: 'Prov', testament: 'OT', chapters: 31 },
  { id: 'ecclesiastes', name: 'Ecclesiastes', abbr: 'Eccl', testament: 'OT', chapters: 12 },
  { id: 'songofsolomon', name: 'Song of Solomon', abbr: 'Song', testament: 'OT', chapters: 8 },
  { id: 'isaiah', name: 'Isaiah', abbr: 'Isa', testament: 'OT', chapters: 66 },
  { id: 'jeremiah', name: 'Jeremiah', abbr: 'Jer', testament: 'OT', chapters: 52 },
  { id: 'lamentations', name: 'Lamentations', abbr: 'Lam', testament: 'OT', chapters: 5 },
  { id: 'ezekiel', name: 'Ezekiel', abbr: 'Ezek', testament: 'OT', chapters: 48 },
  { id: 'daniel', name: 'Daniel', abbr: 'Dan', testament: 'OT', chapters: 12 },
  { id: 'hosea', name: 'Hosea', abbr: 'Hos', testament: 'OT', chapters: 14 },
  { id: 'joel', name: 'Joel', abbr: 'Joel', testament: 'OT', chapters: 3 },
  { id: 'amos', name: 'Amos', abbr: 'Amos', testament: 'OT', chapters: 9 },
  { id: 'obadiah', name: 'Obadiah', abbr: 'Obad', testament: 'OT', chapters: 1 },
  { id: 'jonah', name: 'Jonah', abbr: 'Jonah', testament: 'OT', chapters: 4 },
  { id: 'micah', name: 'Micah', abbr: 'Mic', testament: 'OT', chapters: 7 },
  { id: 'nahum', name: 'Nahum', abbr: 'Nah', testament: 'OT', chapters: 3 },
  { id: 'habakkuk', name: 'Habakkuk', abbr: 'Hab', testament: 'OT', chapters: 3 },
  { id: 'zephaniah', name: 'Zephaniah', abbr: 'Zeph', testament: 'OT', chapters: 3 },
  { id: 'haggai', name: 'Haggai', abbr: 'Hag', testament: 'OT', chapters: 2 },
  { id: 'zechariah', name: 'Zechariah', abbr: 'Zech', testament: 'OT', chapters: 14 },
  { id: 'malachi', name: 'Malachi', abbr: 'Mal', testament: 'OT', chapters: 4 },
  { id: 'matthew', name: 'Matthew', abbr: 'Matt', testament: 'NT', chapters: 28 },
  { id: 'mark', name: 'Mark', abbr: 'Mark', testament: 'NT', chapters: 16 },
  { id: 'luke', name: 'Luke', abbr: 'Luke', testament: 'NT', chapters: 24 },
  { id: 'john', name: 'John', abbr: 'John', testament: 'NT', chapters: 21 },
  { id: 'acts', name: 'Acts', abbr: 'Acts', testament: 'NT', chapters: 28 },
  { id: 'romans', name: 'Romans', abbr: 'Rom', testament: 'NT', chapters: 16 },
  { id: '1corinthians', name: '1 Corinthians', abbr: '1 Cor', testament: 'NT', chapters: 16 },
  { id: '2corinthians', name: '2 Corinthians', abbr: '2 Cor', testament: 'NT', chapters: 13 },
  { id: 'galatians', name: 'Galatians', abbr: 'Gal', testament: 'NT', chapters: 6 },
  { id: 'ephesians', name: 'Ephesians', abbr: 'Eph', testament: 'NT', chapters: 6 },
  { id: 'philippians', name: 'Philippians', abbr: 'Phil', testament: 'NT', chapters: 4 },
  { id: 'colossians', name: 'Colossians', abbr: 'Col', testament: 'NT', chapters: 4 },
  { id: '1thessalonians', name: '1 Thessalonians', abbr: '1 Thess', testament: 'NT', chapters: 5 },
  { id: '2thessalonians', name: '2 Thessalonians', abbr: '2 Thess', testament: 'NT', chapters: 3 },
  { id: '1timothy', name: '1 Timothy', abbr: '1 Tim', testament: 'NT', chapters: 6 },
  { id: '2timothy', name: '2 Timothy', abbr: '2 Tim', testament: 'NT', chapters: 4 },
  { id: 'titus', name: 'Titus', abbr: 'Titus', testament: 'NT', chapters: 3 },
  { id: 'philemon', name: 'Philemon', abbr: 'Phlm', testament: 'NT', chapters: 1 },
  { id: 'hebrews', name: 'Hebrews', abbr: 'Heb', testament: 'NT', chapters: 13 },
  { id: 'james', name: 'James', abbr: 'Jas', testament: 'NT', chapters: 5 },
  { id: '1peter', name: '1 Peter', abbr: '1 Pet', testament: 'NT', chapters: 5 },
  { id: '2peter', name: '2 Peter', abbr: '2 Pet', testament: 'NT', chapters: 3 },
  { id: '1john', name: '1 John', abbr: '1 John', testament: 'NT', chapters: 5 },
  { id: '2john', name: '2 John', abbr: '2 John', testament: 'NT', chapters: 1 },
  { id: '3john', name: '3 John', abbr: '3 John', testament: 'NT', chapters: 1 },
  { id: 'jude', name: 'Jude', abbr: 'Jude', testament: 'NT', chapters: 1 },
  { id: 'revelation', name: 'Revelation', abbr: 'Rev', testament: 'NT', chapters: 22 },
];

// Built-in offline fallback chapters so the codex opens instantaneously even without network.
const OFFLINE_SEED: Record<string, Record<string, BibleVerse[]>> = {
  'John|1': {
    kjv: [
      { verse: 1, text: 'In the beginning was the Word, and the Word was with God, and the Word was God.' },
      { verse: 2, text: 'The same was in the beginning with God.' },
      { verse: 3, text: 'All things were made by him; and without him was not any thing made that was made.' },
      { verse: 4, text: 'In him was life; and the life was the light of men.' },
      { verse: 5, text: 'And the light shineth in darkness; and the darkness comprehended it not.' },
      { verse: 14, text: 'And the Word was made flesh, and dwelt among us, (and we beheld his glory, the glory as of the only begotten of the Father,) full of grace and truth.' },
    ],
    web: [
      { verse: 1, text: 'In the beginning was the Word, and the Word was with God, and the Word was God.' },
      { verse: 2, text: 'The same was in the beginning with God.' },
      { verse: 3, text: 'All things were made through him. Without him, nothing was made that has been made.' },
      { verse: 4, text: 'In him was life, and the life was the light of men.' },
      { verse: 5, text: 'The light shines in the darkness, and the darkness hasn’t overcome it.' },
      { verse: 14, text: 'The Word became flesh, and lived among us. We saw his glory, such glory as of the one and only Son of the Father, full of grace and truth.' },
    ],
    ylt: [
      { verse: 1, text: 'In the beginning was the Word, and the Word was with God, and the Word was God;' },
      { verse: 2, text: 'this one was in the beginning with God;' },
      { verse: 3, text: 'all things through him did happen, and without him happened not even one thing that hath happened.' },
      { verse: 4, text: 'In him was life, and the life was the light of men,' },
      { verse: 5, text: 'and the light in the darkness did shine, and the darkness did not perceive it.' },
      { verse: 14, text: 'And the Word became flesh, and did tabernacle among us, and we beheld his glory, glory as of an only begotten of a father, full of grace and truth.' },
    ],
  },
  'Genesis|1': {
    kjv: [
      { verse: 1, text: 'In the beginning God created the heaven and the earth.' },
      { verse: 2, text: 'And the earth was without form, and void; and darkness was upon the face of the deep. And the Spirit of God moved upon the face of the waters.' },
      { verse: 3, text: 'And God said, Let there be light: and there was light.' },
      { verse: 4, text: 'And God saw the light, that it was good: and God divided the light from the darkness.' },
      { verse: 5, text: 'And God called the light Day, and the darkness he called Night. And the evening and the morning were the first day.' },
    ],
    web: [
      { verse: 1, text: 'In the beginning, God created the heavens and the earth.' },
      { verse: 2, text: 'The earth was formless and empty. Darkness was on the surface of the deep and God’s Spirit was hovering over the surface of the waters.' },
      { verse: 3, text: 'God said, “Let there be light,” and there was light.' },
      { verse: 4, text: 'God saw the light, and saw that it was good. God divided the light from the darkness.' },
      { verse: 5, text: 'God called the light “day”, and the darkness he called “night”. There was evening and there was morning, the first day.' },
    ],
    ylt: [
      { verse: 1, text: 'In the beginning of God’s preparing the heavens and the earth—' },
      { verse: 2, text: 'the earth hath existed waste and void, and darkness is on the face of the deep, and the Spirit of God fluttering on the face of the waters,' },
      { verse: 3, text: 'and God saith, “Let light be;” and light is.' },
      { verse: 4, text: 'And God seeth the light that it is good, and God separateth between the light and the darkness,' },
      { verse: 5, text: 'and God calleth to the light “Day,” and to the darkness He hath called “Night;” and there is an evening, and there is a morning—day one.' },
    ],
  },
  'Psalms|23': {
    kjv: [
      { verse: 1, text: 'The LORD is my shepherd; I shall not want.' },
      { verse: 2, text: 'He maketh me to lie down in green pastures: he leadeth me beside the still waters.' },
      { verse: 3, text: 'He restoreth my soul: he leadeth me in the paths of righteousness for his name’s sake.' },
      { verse: 4, text: 'Yea, though I walk through the valley of the shadow of death, I will fear no evil: for thou art with me; thy rod and thy staff they comfort me.' },
      { verse: 5, text: 'Thou preparest a table before me in the presence of mine enemies: thou anointest my head with oil; my cup runneth over.' },
      { verse: 6, text: 'Surely goodness and mercy shall follow me all the days of my life: and I will dwell in the house of the LORD for ever.' },
    ],
    web: [
      { verse: 1, text: 'Yahweh is my shepherd: I shall lack nothing.' },
      { verse: 2, text: 'He makes me lie down in green pastures. He leads me beside still waters.' },
      { verse: 3, text: 'He restores my soul. He guides me in the paths of righteousness for his name’s sake.' },
      { verse: 4, text: 'Even though I walk through the valley of the shadow of death, I will fear no evil, for you are with me. Your rod and your staff, they comfort me.' },
      { verse: 5, text: 'You prepare a table before me in the presence of my enemies. You anoint my head with oil. My cup runs over.' },
      { verse: 6, text: 'Surely goodness and loving kindness shall follow me all the days of my life, and I will dwell in Yahweh’s house forever.' },
    ],
  },
};

const CACHE_PREFIX = 'codex_bible_v1:';
const memoryCache = new Map<string, BibleChapterResult>();

function cacheKey(book: string, chapter: number, translation: string): string {
  return `${book}|${chapter}|${translation}`;
}

export async function fetchBibleChapter(
  book: string,
  chapter: number,
  translation: string,
): Promise<BibleChapterResult> {
  const key = cacheKey(book, chapter, translation);
  const mem = memoryCache.get(key);
  if (mem) return { ...mem, source: 'cached' };

  try {
    const raw = localStorage.getItem(CACHE_PREFIX + key);
    if (raw) {
      const parsed = JSON.parse(raw) as BibleChapterResult;
      if (Array.isArray(parsed.verses) && parsed.verses.length > 0) {
        memoryCache.set(key, parsed);
        return { ...parsed, source: 'cached' };
      }
    }
  } catch {
    // ignore storage errors
  }

  try {
    const query = encodeURIComponent(`${book} ${chapter}`);
    const url = `https://bible-api.com/${query}?translation=${encodeURIComponent(translation)}`;
    const res = await fetch(url, { mode: 'cors' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const rawVerses = Array.isArray(data.verses) ? data.verses : [];
    const verses: BibleVerse[] = rawVerses.map((v: { verse: number; text: string }) => ({
      verse: Number(v.verse),
      text: String(v.text || '').replace(/\s+/g, ' ').trim(),
    }));
    if (verses.length === 0) throw new Error('Empty verse list returned');
    const result: BibleChapterResult = {
      book,
      chapter,
      translation,
      verses,
      source: 'live',
    };
    memoryCache.set(key, result);
    try {
      localStorage.setItem(CACHE_PREFIX + key, JSON.stringify(result));
    } catch {
      // ignore quota
    }
    return result;
  } catch (err) {
    const seedKey = `${book}|${chapter}`;
    const seedBook = OFFLINE_SEED[seedKey];
    const seedVerses = seedBook?.[translation] || seedBook?.kjv || seedBook?.web;
    if (seedVerses) {
      return {
        book,
        chapter,
        translation,
        verses: seedVerses,
        source: 'offline-seed',
        note: `Offline excerpt loaded (${err instanceof Error ? err.message : 'network unavailable'}).`,
      };
    }
    throw new Error(
      `Could not load ${book} ${chapter} (${translation.toUpperCase()}): ${err instanceof Error ? err.message : 'offline'}.`,
    );
  }
}

export function parseReference(input: string): { book: string; chapter: number; verse?: number } | null {
  const clean = input.trim().replace(/\s+/g, ' ');
  if (!clean) return null;
  const m = clean.match(/^([1-3]?\s*[A-Za-z][A-Za-z\s]*?)\s+(\d+)(?::(\d+))?$/);
  if (!m) {
    const bookOnly = BOOKS.find(
      (b) => b.name.toLowerCase() === clean.toLowerCase() || b.abbr.toLowerCase() === clean.toLowerCase(),
    );
    return bookOnly ? { book: bookOnly.name, chapter: 1 } : null;
  }
  const rawBook = m[1].trim().toLowerCase();
  const chapter = Math.max(1, parseInt(m[2], 10));
  const verse = m[3] ? Math.max(1, parseInt(m[3], 10)) : undefined;
  const match = BOOKS.find(
    (b) =>
      b.name.toLowerCase() === rawBook ||
      b.abbr.toLowerCase() === rawBook ||
      b.id === rawBook.replace(/\s+/g, '') ||
      b.name.toLowerCase().startsWith(rawBook),
  );
  if (!match) return null;
  return { book: match.name, chapter: Math.min(chapter, match.chapters), verse };
}

export interface SearchHit {
  book: string;
  chapter: number;
  verse: number;
  translation: string;
  text: string;
}

export function searchLoadedScripture(query: string): SearchHit[] {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  const hits: SearchHit[] = [];
  const seen = new Set<string>();

  const scanChapter = (book: string, chapter: number, translation: string, verses: BibleVerse[]) => {
    for (const v of verses) {
      if (v.text.toLowerCase().includes(q)) {
        const k = `${book}|${chapter}|${v.verse}|${translation}`;
        if (!seen.has(k)) {
          seen.add(k);
          hits.push({ book, chapter, verse: v.verse, translation, text: v.text });
        }
      }
    }
  };

  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(CACHE_PREFIX)) {
        const item = JSON.parse(localStorage.getItem(k) || '{}') as BibleChapterResult;
        if (item.verses) scanChapter(item.book, item.chapter, item.translation, item.verses);
      }
    }
  } catch {
    // ignore
  }

  for (const [bkChap, byTrans] of Object.entries(OFFLINE_SEED)) {
    const [book, chapStr] = bkChap.split('|');
    const chapter = Number(chapStr);
    for (const [trans, verses] of Object.entries(byTrans)) {
      scanChapter(book, chapter, trans, verses);
    }
  }

  return hits.slice(0, 40);
}
