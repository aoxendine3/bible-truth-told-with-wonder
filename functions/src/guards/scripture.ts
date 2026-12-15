// G1 Scripture Reference Guard.
// Finds Bible references in text and rejects books or chapters that do not
// exist. Chapter counts are for the 66-book Protestant canon (English
// versification). Deuterocanonical books are recognised and labelled, not
// rejected. Verse numbers are only sanity-checked (1..176, Psalm 119 being the
// longest chapter); a per-chapter verse table is not included, so a verse
// beyond the end of a real chapter is not caught. The guard says so in its
// result rather than claiming more.

const CHAPTERS: Record<string, number> = {
  Genesis: 50, Exodus: 40, Leviticus: 27, Numbers: 36, Deuteronomy: 34,
  Joshua: 24, Judges: 21, Ruth: 4, "1 Samuel": 31, "2 Samuel": 24,
  "1 Kings": 22, "2 Kings": 25, "1 Chronicles": 29, "2 Chronicles": 36,
  Ezra: 10, Nehemiah: 13, Esther: 10, Job: 42, Psalms: 150, Proverbs: 31,
  Ecclesiastes: 12, "Song of Songs": 8, Isaiah: 66, Jeremiah: 52,
  Lamentations: 5, Ezekiel: 48, Daniel: 12, Hosea: 14, Joel: 3, Amos: 9,
  Obadiah: 1, Jonah: 4, Micah: 7, Nahum: 3, Habakkuk: 3, Zephaniah: 3,
  Haggai: 2, Zechariah: 14, Malachi: 4,
  Matthew: 28, Mark: 16, Luke: 24, John: 21, Acts: 28, Romans: 16,
  "1 Corinthians": 16, "2 Corinthians": 13, Galatians: 6, Ephesians: 6,
  Philippians: 4, Colossians: 4, "1 Thessalonians": 5, "2 Thessalonians": 3,
  "1 Timothy": 6, "2 Timothy": 4, Titus: 3, Philemon: 1, Hebrews: 13,
  James: 5, "1 Peter": 5, "2 Peter": 3, "1 John": 5, "2 John": 1,
  "3 John": 1, Jude: 1, Revelation: 22,
};

const DEUTEROCANON = new Set([
  "Tobit", "Judith", "1 Maccabees", "2 Maccabees", "Wisdom", "Sirach", "Baruch",
]);

// Alternate names and common abbreviations -> canonical name.
const ALIASES: Record<string, string> = {
  gen: "Genesis", ex: "Exodus", exod: "Exodus", lev: "Leviticus", num: "Numbers",
  deut: "Deuteronomy", dt: "Deuteronomy", josh: "Joshua", judg: "Judges",
  "1 sam": "1 Samuel", "2 sam": "2 Samuel", "1 kgs": "1 Kings", "2 kgs": "2 Kings",
  "1 chr": "1 Chronicles", "2 chr": "2 Chronicles", "1 chron": "1 Chronicles", "2 chron": "2 Chronicles",
  neh: "Nehemiah", esth: "Esther", ps: "Psalms", psa: "Psalms", psalm: "Psalms",
  prov: "Proverbs", eccl: "Ecclesiastes", eccles: "Ecclesiastes", qoheleth: "Ecclesiastes",
  "song of solomon": "Song of Songs", song: "Song of Songs", canticles: "Song of Songs",
  isa: "Isaiah", jer: "Jeremiah", lam: "Lamentations", ezek: "Ezekiel", dan: "Daniel",
  hos: "Hosea", obad: "Obadiah", mic: "Micah", nah: "Nahum", hab: "Habakkuk",
  zeph: "Zephaniah", hag: "Haggai", zech: "Zechariah", mal: "Malachi",
  matt: "Matthew", mt: "Matthew", mk: "Mark", lk: "Luke", jn: "John",
  rom: "Romans", "1 cor": "1 Corinthians", "2 cor": "2 Corinthians", gal: "Galatians",
  eph: "Ephesians", phil: "Philippians", col: "Colossians",
  "1 thess": "1 Thessalonians", "2 thess": "2 Thessalonians",
  "1 tim": "1 Timothy", "2 tim": "2 Timothy", phlm: "Philemon", heb: "Hebrews",
  jas: "James", "1 pet": "1 Peter", "2 pet": "2 Peter", rev: "Revelation",
  revelations: "Revelation", "wisdom of solomon": "Wisdom", ecclesiasticus: "Sirach",
  "1 macc": "1 Maccabees", "2 macc": "2 Maccabees",
};

const ORDINAL: Record<string, string> = { i: "1", ii: "2", iii: "3", first: "1", second: "2", third: "3" };

function canonical(rawBook: string): string | null {
  let b = rawBook.toLowerCase().replace(/\./g, "").replace(/\s+/g, " ").trim();
  b = b.replace(/^(i{1,3}|first|second|third)\s+/, (m) => ORDINAL[m.trim()] + " ");
  if (ALIASES[b]) return ALIASES[b];
  for (const name of [...Object.keys(CHAPTERS), ...DEUTEROCANON]) {
    if (name.toLowerCase() === b) return name;
  }
  return null;
}

const BOOK_WORDS = [
  ...Object.keys(CHAPTERS), ...DEUTEROCANON, ...Object.keys(ALIASES),
].map((s) => s.replace(/^[123] /, "")).filter((v, i, a) => a.indexOf(v) === i)
  .sort((a, b) => b.length - a.length)
  .map((s) => s.replace(/ /g, "\\s+"));

// e.g. "Daniel 5:30-31", "1 Kgs 16:29", "Ps. 119:176", "II Kings 18", "Gen 1"
const REF = new RegExp(
  String.raw`\b((?:[123]|I{1,3}|First|Second|Third)\s+)?(` + BOOK_WORDS.join("|") +
  String.raw`)\.?\s+(\d{1,3})(?::(\d{1,3})(?:\s*[-–]\s*(\d{1,3}))?)?\b`,
  "gi",
);

export interface RefCheck {
  text: string;
  book: string | null;
  chapter: number;
  verse?: number;
  ok: boolean;
  note?: string;
}

export function checkScripture(answer: string): { refs: RefCheck[]; problems: string[]; scope: string } {
  const refs: RefCheck[] = [];
  for (const m of answer.matchAll(REF)) {
    const [whole, prefix = "", bookWord, ch, vs] = m;
    const book = canonical(prefix + bookWord);
    const chapter = Number(ch);
    const verse = vs ? Number(vs) : undefined;
    // Words like "Song" or "Mark" are also ordinary words; only treat as a
    // reference when it has a chapter:verse, or a canonical full book name.
    const fullName = book !== null && book.replace(/^[123] /, "").toLowerCase() === bookWord.toLowerCase().replace(/\s+/g, " ");
    const looksLikeRef = verse !== undefined || prefix !== "" || fullName;
    if (!looksLikeRef) continue;
    if (!book) {
      refs.push({ text: whole, book: null, chapter, verse, ok: false, note: "unknown book" });
    } else if (DEUTEROCANON.has(book)) {
      refs.push({ text: whole, book, chapter, verse, ok: true, note: "deuterocanonical (not in the Protestant canon)" });
    } else if (chapter < 1 || chapter > CHAPTERS[book]) {
      refs.push({ text: whole, book, chapter, verse, ok: false, note: `${book} has ${CHAPTERS[book]} chapters` });
    } else if (verse !== undefined && (verse < 1 || verse > 176)) {
      refs.push({ text: whole, book, chapter, verse, ok: false, note: "verse number out of range" });
    } else {
      refs.push({ text: whole, book, chapter, verse, ok: true });
    }
  }
  const problems = refs.filter((r) => !r.ok).map((r) => `"${r.text}": ${r.note}`);
  return { refs, problems, scope: "book and chapter checked; verse only range-checked (1-176)" };
}

export const BOOKS = CHAPTERS;
