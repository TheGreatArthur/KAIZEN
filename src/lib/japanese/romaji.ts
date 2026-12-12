import { kanaToRomaji } from "./kana";

/** A run of kana (with ー, っ and digits) that can carry a romaji reading. */
const KANA_WORD = /[ぁ-ゖァ-ヺー０-９0-9]*[ぁ-ゖァ-ヺ][ぁ-ゖァ-ヺー０-９0-9]*/gu;

export type JapaneseSegment = { text: string; romaji?: string };

const FULLWIDTH_DIGIT = /[０-９]/g;

/** Long vowels written with a circumflex, as in the course (ôkii, sûtsu, kinô); ii stays, as in ôkii. */
function circumflex(romaji: string): string {
  return romaji
    .replace(/o[ou]/g, "ô")
    .replace(/uu/g, "û")
    .replace(/aa/g, "â")
    .replace(/ee/g, "ê");
}

/**
 * Display romaji of one kana word. Words are separated by spaces or punctuation in the course,
 * so a final は / へ is read as the particle (wa / e), as in これは, こんにちは, うちへ.
 */
export function wordRomaji(word: string): string {
  const w = word.replace(FULLWIDTH_DIGIT, (d) => String.fromCharCode(d.charCodeAt(0) - 0xfee0));
  if (w === "は") return "wa";
  if (w === "へ") return "e";
  if (w.length > 1 && w.endsWith("は")) return `${circumflex(kanaToRomaji(w.slice(0, -1)))}wa`;
  if (w.length > 1 && w.endsWith("へ")) return `${circumflex(kanaToRomaji(w.slice(0, -1)))}e`;
  return circumflex(kanaToRomaji(w));
}

/** Splits mixed text into kana words (with their romaji) and the rest (French, punctuation, kanji). */
export function segmentJapanese(text: string): JapaneseSegment[] {
  const out: JapaneseSegment[] = [];
  let last = 0;
  for (const m of text.matchAll(KANA_WORD)) {
    if (m.index > last) out.push({ text: text.slice(last, m.index) });
    out.push({ text: m[0], romaji: wordRomaji(m[0]) });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last) });
  return out;
}

export const hasKana = (text: string) => /[ぁ-ゖァ-ヺ]/u.test(text);
