import type { Exercise, Vocabulary } from "@/types/content";

/**
 * Supplementary vocabulary-recognition exercises, generated deterministically from each
 * lesson's vocabulary: « Que signifie X ? » with three distractors from the same lesson.
 */
export const VOCAB_CONCEPT_SUFFIX = "vocabulaire";

export function vocabularyConceptId(lessonId: string): string {
  return `${lessonId}-${VOCAB_CONCEPT_SUFFIX}`;
}

function pickDistractors(items: Vocabulary[], index: number, count: number): Vocabulary[] {
  const target = items[index];
  const others = items.filter((v, i) => i !== index && v.french !== target.french);
  // Prefer words of the same category (nationality with nationality…), then the rest; deterministic rotation.
  const sameCat = others.filter((v) => v.category && v.category === target.category);
  const pool = [...sameCat, ...others.filter((v) => !sameCat.includes(v))];
  const out: Vocabulary[] = [];
  for (let k = 0; out.length < count && k < pool.length; k++) {
    const v = pool[(index * 7 + k * 3) % pool.length];
    if (!out.includes(v)) out.push(v);
  }
  for (const v of pool) if (out.length < count && !out.includes(v)) out.push(v);
  return out;
}

export function vocabularyExercises(lessonId: string, vocabulary: Vocabulary[]): Exercise[] {
  // Grammatical words (particles, です…) are taught in the lesson text, not as flashcards.
  const items = vocabulary.filter((v) => [...v.reading].length > 1 && !v.french.startsWith("postposition"));
  if (items.length < 4) return [];
  return items.map((v, index) => {
    const distractors = pickDistractors(items, index, 3);
    const choices = [v, ...distractors]
      .map((d) => d.french)
      .sort((a, b) => a.localeCompare(b, "fr"));
    return {
      id: `vocab-${v.id}`,
      lessonId,
      type: "choice",
      instruction: "Que signifie ce mot ?",
      prompt: v.japanese,
      promptRomaji: v.romaji,
      audio: v.reading,
      choices,
      correction: {
        acceptedAnswers: [v.french],
        explanation: `${v.japanese}${v.romaji ? ` [${v.romaji}]` : ""} = ${v.french}.`,
      },
      conceptIds: [vocabularyConceptId(lessonId)],
      difficulty: 1,
      source: { origin: "supplementary", pages: v.source.pages, note: "Exercice de vocabulaire généré à partir de la liste de la leçon" },
      usage: "practice",
      glossary: [],
    } satisfies Exercise;
  });
}
