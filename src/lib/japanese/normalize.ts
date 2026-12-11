import { expandPattern } from "@/lib/corrections/patterns";
import { digitsToReadingPatterns } from "./numbers";
import { expandLongVowels, hasLatin, katakanaToHiragana, kanaToRomaji, romajiToHiragana } from "./kana";

/** Punctuation that never changes the meaning of an answer. */
const PUNCTUATION = /[\s　。、，．,.!?！？・「」『』"“”'‘’()（）…〜～:：;；]/gu;

export function stripPunctuation(text: string): string {
  return text.replace(PUNCTUATION, "");
}

/** Readings of words that can be typed in kanji, longest first (日本人 → にほんじん). */
export type ReadingDictionary = ReadonlyArray<readonly [written: string, reading: string]>;

export function applyReadings(text: string, dictionary: ReadingDictionary): string {
  let out = text;
  for (const [written, reading] of dictionary) {
    if (out.includes(written)) out = out.replaceAll(written, reading);
  }
  return out;
}

/** ー becomes the vowel it lengthens, so コーヒー, こーひー and こおひい compare equal. */
export function expandChoonpu(hiragana: string): string {
  const VOWEL_KANA: Record<string, string> = { a: "あ", i: "い", u: "う", e: "え", o: "お" };
  let out = "";
  for (const ch of hiragana) {
    if (ch === "ー") {
      const vowel = kanaToRomaji(out.slice(-1)).slice(-1);
      out += VOWEL_KANA[vowel] ?? "";
    } else out += ch;
  }
  return out;
}

export interface ComparableForms {
  /** Candidate hiragana spellings of the answer (several when romaji long vowels are ambiguous). */
  forms: string[];
  /** True when the learner typed romaji: は/わ, を/お, へ/え cannot be told apart. */
  fromRomaji: boolean;
}

const ROMAJI_PARTICLES: Record<string, string> = { wa: "は", o: "を", wo: "を", e: "へ" };

function romajiForms(text: string): string[] {
  // Standalone particles are written は/を/へ in kana.
  const tokens = text
    .toLowerCase()
    .split(/[\s,.!?]+/)
    .filter(Boolean)
    .map((t) => ROMAJI_PARTICLES[t] ?? t);
  const joined = tokens.join("");
  // A hyphen is either a word separator (furansu-jin) or a long-vowel mark typed as "-" (ko-hi-).
  const variants = joined.includes("-") ? [joined.replaceAll("-", ""), joined] : [joined];
  // "kinyoubi" / "kinnyoubi" can mean きんようび (Hepburn n + y) as well as きにょうび.
  for (const v of [...variants]) {
    if (/n{1,2}y/.test(v)) variants.push(v.replace(/n{1,2}y/g, "n'y"));
  }
  return variants.flatMap(expandLongVowels).map(romajiToHiragana);
}

/**
 * Normalizes a Japanese answer (kana, kanji or romaji) into comparable hiragana forms.
 * With `digits`, numbers typed in figures (9じ, 2,000えん) are read like the course does.
 */
export function toComparable(input: string, dictionary: ReadingDictionary = [], digits = false): ComparableForms {
  const nfkc = applyReadings(input.normalize("NFKC").trim(), dictionary);
  const fromRomaji = hasLatin(nfkc);
  const withNumbers = digits && /\d/.test(nfkc) ? expandPattern(digitsToReadingPatterns(nfkc)) : [nfkc];
  const raw = fromRomaji ? withNumbers.flatMap(romajiForms) : withNumbers;
  const forms = raw.map((r) => expandChoonpu(katakanaToHiragana(stripPunctuation(r))));
  return { forms: [...new Set(forms)], fromRomaji };
}

/** Normalizes a French answer: case, accents, apostrophes, punctuation and spacing are ignored. */
export function normalizeFrench(input: string): string {
  return input
    .normalize("NFKC")
    .toLowerCase()
    .replaceAll("œ", "oe")
    .replaceAll("æ", "ae")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[’'`´-]/g, " ")
    .replace(/[.,!?;:«»"“”()…]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/* ------------------------------------------------------------------ */
/* Error diagnostics: they explain an error, they never accept it.     */
/* ------------------------------------------------------------------ */

const SMALL_TO_BIG: Record<string, string> = {
  ぁ: "あ",
  ぃ: "い",
  ぅ: "う",
  ぇ: "え",
  ぉ: "お",
  っ: "つ",
  ゃ: "や",
  ゅ: "ゆ",
  ょ: "よ",
  ゎ: "わ",
};

export function stripDakuten(text: string): string {
  return text.normalize("NFD").replace(/[゙゚]/g, "").normalize("NFC");
}

export function enlargeSmallKana(text: string): string {
  return [...text].map((c) => SMALL_TO_BIG[c] ?? c).join("");
}

/** Removes vowel lengthening (おう, えい, doubled vowels) to detect long-vowel mistakes. */
export function shortenVowels(text: string): string {
  let out = "";
  let lastVowel = "";
  for (const ch of text) {
    const romaji = kanaToRomaji(ch);
    const isPureVowel = /^[aiueo]$/.test(romaji);
    if (isPureVowel && lastVowel && (romaji === lastVowel || (lastVowel === "o" && romaji === "u") || (lastVowel === "e" && romaji === "i"))) {
      continue;
    }
    out += ch;
    lastVowel = romaji.slice(-1);
    if (!/[aiueo]$/.test(lastVowel)) lastVowel = "";
  }
  return out;
}

export function particleInsensitive(text: string): string {
  return text.replace(/は/g, "わ").replace(/を/g, "お").replace(/へ/g, "え");
}
