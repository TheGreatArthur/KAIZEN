import { BASE_WORDS, type KanaWord } from "@/content/kana/words";
import type { Character, KanaScript } from "@/types/kana";
import type { Vocabulary } from "@/types/content";

const HIRAGANA_ONLY = /^[ぁ-ゖー]+$/u;
const KATAKANA_ONLY = /^[ァ-ヺー]+$/u;
const SMALL_COMBINING = new Set([..."ゃゅょぁぃぅぇぉゎャュョァィゥェォヮ"]);
/** Marks without a reading of their own: allowed in any word once the surrounding kana are studied. */
const MARKS = new Set(["っ", "ッ", "ー"]);

/** Splits a kana word into reading units: き|ゃ → きゃ, フ|ァ → ファ. */
export function segmentKana(word: string): string[] {
  const units: string[] = [];
  for (const ch of word) {
    if (SMALL_COMBINING.has(ch) && units.length && !MARKS.has(units[units.length - 1])) units[units.length - 1] += ch;
    else units.push(ch);
  }
  return units;
}

/** Course vocabulary written only in one script, plus the base reading list. Deduplicated, stable order. */
export function readingWords(script: KanaScript, vocabulary: Vocabulary[]): KanaWord[] {
  const re = script === "hiragana" ? HIRAGANA_ONLY : KATAKANA_ONLY;
  const fromCourse: KanaWord[] = vocabulary
    .filter((v) => re.test(v.japanese) && [...v.japanese].length >= 2)
    .map((v) => ({ word: v.japanese, french: v.french, script, lessonId: v.lessonId }));
  const seen = new Set<string>();
  return [...BASE_WORDS.filter((w) => w.script === script), ...fromCourse].filter((w) => !seen.has(w.word) && seen.add(w.word));
}

/**
 * Words whose every reading unit is among the studied characters. The marks っ, ッ and ー are
 * accepted without being selected (they have no reading of their own); small kana that only
 * exist inside a combination (ゃ, ァ…) require that combination to be studied.
 */
export function wordsForCharacters(words: KanaWord[], studied: Character[]): KanaWord[] {
  const known = new Set(studied.map((c) => c.char));
  return words.filter((w) => segmentKana(w.word).every((u) => known.has(u) || MARKS.has(u)));
}
