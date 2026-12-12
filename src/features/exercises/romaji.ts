import type { Exercise } from "@/types/content";

/**
 * Whether romaji may be written under the Japanese of an exercise.
 * Not when the reading is what is asked: answers in romaji, spelling of a word given in [romaji],
 * kana matched with their readings, tracing.
 */
export function romajiAllowed(e: Exercise): boolean {
  if (e.type === "handwriting") return false;
  if (e.type === "text" && e.answerKind === "romaji") return false;
  if (/\[[^\]]*[a-zâêîôû][^\]]*\]/i.test(e.instruction)) return false;
  if (e.type === "match" && e.pairs.every((p) => !/[぀-ヿ]/u.test(p.right))) return false;
  return true;
}
