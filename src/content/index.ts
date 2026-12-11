import { lessonModuleSchema } from "@/schemas/content";
import type { Concept, Exercise, Lesson, LessonModule, MicroExam, Vocabulary } from "@/types/content";
import type { ReadingDictionary } from "@/lib/japanese/normalize";
import { vocabularyConceptId, vocabularyExercises } from "./exercises/vocabulary";
import { lecon01 } from "./lessons/lecon-01";
import { lecon02 } from "./lessons/lecon-02";
import { lecon03 } from "./lessons/lecon-03";
import { lecon04 } from "./lessons/lecon-04";
import { lecon05 } from "./lessons/lecon-05";
import { lecon06 } from "./lessons/lecon-06";
import { lecon07 } from "./lessons/lecon-07";
import { lecon08 } from "./lessons/lecon-08";
import { lecon09 } from "./lessons/lecon-09";
import { lecon10 } from "./lessons/lecon-10";
import { missingLessons } from "./lessons/missing";
import { prononciation } from "./lessons/prononciation";
import { salutations } from "./lessons/salutations";

/**
 * Content registry: every lesson module is validated by its Zod schema when loaded,
 * then enriched with generated vocabulary exercises. Lessons are sorted in PDF order.
 */
const SOURCES = [
  prononciation,
  salutations,
  lecon01,
  lecon02,
  lecon03,
  lecon04,
  lecon05,
  lecon06,
  lecon07,
  lecon08,
  lecon09,
  lecon10,
  ...missingLessons,
];

function build(): LessonModule[] {
  return SOURCES.map((source) => {
    const m = lessonModuleSchema.parse(source);
    const vocabExercises = vocabularyExercises(m.lesson.id, m.vocabulary);
    const concepts = vocabExercises.length
      ? [...m.concepts, { id: vocabularyConceptId(m.lesson.id), lessonId: m.lesson.id, label: "Vocabulaire de la leçon" }]
      : m.concepts;
    const vocabularyIds = m.lesson.vocabularyIds.length ? m.lesson.vocabularyIds : m.vocabulary.map((v) => v.id);
    return {
      ...m,
      concepts,
      exercises: [...m.exercises, ...vocabExercises],
      lesson: {
        ...m.lesson,
        vocabularyIds,
        exerciseIds: [...m.lesson.exerciseIds, ...vocabExercises.map((e) => e.id)],
      },
    };
  }).sort((a, b) => a.lesson.order - b.lesson.order);
}

export const MODULES: LessonModule[] = build();

export const LESSONS: Lesson[] = MODULES.map((m) => m.lesson);

const lessonById = new Map(LESSONS.map((l) => [l.id, l]));
const moduleById = new Map(MODULES.map((m) => [m.lesson.id, m]));
const exerciseById = new Map(MODULES.flatMap((m) => m.exercises).map((e) => [e.id, e]));
const vocabularyById = new Map(MODULES.flatMap((m) => m.vocabulary).map((v) => [v.id, v]));
const conceptById = new Map(MODULES.flatMap((m) => m.concepts).map((c) => [c.id, c]));
const examById = new Map(MODULES.flatMap((m) => (m.exam ? [m.exam] : [])).map((e) => [e.id, e]));

export const getLesson = (id: string): Lesson | undefined => lessonById.get(id);
export const getModule = (id: string): LessonModule | undefined => moduleById.get(id);
export const getExercise = (id: string): Exercise | undefined => exerciseById.get(id);
export const getVocabulary = (id: string): Vocabulary | undefined => vocabularyById.get(id);
export const getConcept = (id: string): Concept | undefined => conceptById.get(id);
export const getExam = (id: string): MicroExam | undefined => examById.get(id);
export const allExercises = (): Exercise[] => [...exerciseById.values()];
export const allVocabulary = (): Vocabulary[] => [...vocabularyById.values()];

export function exercisesOf(lessonId: string): Exercise[] {
  return moduleById.get(lessonId)?.exercises ?? [];
}

/** Previous and next available lessons (navigation is free: no lesson is locked). */
export function neighbours(lessonId: string): { previous?: Lesson; next?: Lesson } {
  const i = LESSONS.findIndex((l) => l.id === lessonId);
  return { previous: LESSONS[i - 1], next: LESSONS[i + 1] };
}

/** Kanji spellings of the vocabulary, so answers typed with an IME are accepted. */
export const READING_DICTIONARY: ReadingDictionary = MODULES.flatMap((m) => m.vocabulary)
  .filter((v): v is Vocabulary & { kanji: string } => !!v.kanji)
  .map((v) => [v.kanji, v.reading] as const)
  .sort((a, b) => b[0].length - a[0].length);
