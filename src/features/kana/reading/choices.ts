import type { Character } from "@/types/kana";
import { shuffle } from "./quiz";

export type ChoiceDirection = "kana-to-romaji" | "romaji-to-kana";

export interface ChoiceQuestion {
  character: Character;
  /** Characters offered as answers, including the right one, shuffled. */
  options: Character[];
}

/**
 * Builds one question per character with `size` options. Distractors come from the selection
 * first (what the learner is studying), then from `pool` when the selection is too small.
 * Characters sharing a romaji (ぢ/じ, づ/ず) are never offered together.
 */
export function buildChoiceQuestions(
  selection: Character[],
  pool: Character[],
  size = 4,
  random: () => number = Math.random,
): ChoiceQuestion[] {
  return shuffle(selection, random).map((character) => {
    const sameSound = (c: Character) => c.romaji.some((r) => character.romaji.includes(r));
    const candidates = [...shuffle(selection, random), ...shuffle(pool, random)].filter((c) => c.id !== character.id && !sameSound(c));
    const distractors: Character[] = [];
    for (const c of candidates) {
      if (distractors.length >= size - 1) break;
      if (!distractors.some((d) => d.id === c.id || d.romaji[0] === c.romaji[0])) distractors.push(c);
    }
    return { character, options: shuffle([character, ...distractors], random) };
  });
}
