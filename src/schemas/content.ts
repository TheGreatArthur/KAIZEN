import { z } from "zod";

/**
 * Schemas of the pedagogical content. They are the single source of truth:
 * TypeScript types are inferred from them (see `src/types/content.ts`) and every
 * content module is validated against them in the test suite.
 */

const id = z.string().regex(/^[a-z0-9][a-z0-9-]*$/, "identifiant en kebab-case");

export const sourceReferenceSchema = z.object({
  origin: z.enum(["pdf", "supplementary"]),
  /** Physical pages of `docs/Japonais-niveau-1.pdf` (1–56). */
  pages: z.array(z.number().int().min(1).max(56)).default([]),
  /** Identifier of the exercise in the PDF, e.g. `L1-3-ex2` (lesson 1, section 3, item 2). */
  originalExerciseId: z.string().optional(),
  note: z.string().optional(),
});

export const japaneseTextSchema = z.object({
  japanese: z.string().min(1),
  romaji: z.string().optional(),
  french: z.string().optional(),
});

export const illustrationSchema = z.object({
  src: z.string().startsWith("/illustrations/"),
  alt: z.string().min(1),
  caption: z.string().optional(),
  pages: z.array(z.number().int()).default([]),
});

const sectionBase = {
  id,
  title: z.string().min(1),
  source: sourceReferenceSchema,
};

export const lessonSectionSchema = z.discriminatedUnion("kind", [
  z.object({ ...sectionBase, kind: z.literal("explanation"), paragraphs: z.array(z.string().min(1)).min(1) }),
  z.object({
    ...sectionBase,
    kind: z.literal("grammar"),
    rules: z.array(z.string().min(1)).min(1),
    examples: z.array(japaneseTextSchema).default([]),
  }),
  z.object({ ...sectionBase, kind: z.literal("examples"), items: z.array(japaneseTextSchema).min(1) }),
  z.object({
    ...sectionBase,
    kind: z.literal("dialogue"),
    context: z.string().optional(),
    lines: z.array(z.object({ speaker: z.string().min(1) }).merge(japaneseTextSchema)).min(1),
  }),
  z.object({
    ...sectionBase,
    kind: z.literal("table"),
    caption: z.string().optional(),
    columns: z.array(z.string()).min(1),
    rows: z.array(z.array(z.string())).min(1),
  }),
  z.object({ ...sectionBase, kind: z.literal("vocabulary"), vocabularyIds: z.array(id).min(1) }),
  z.object({ ...sectionBase, kind: z.literal("illustration"), illustration: illustrationSchema }),
  z.object({ ...sectionBase, kind: z.literal("note"), tone: z.enum(["info", "warning"]), text: z.string().min(1) }),
]);

export const vocabularySchema = z.object({
  id,
  japanese: z.string().min(1),
  /** Reading in kana (equal to `japanese` when the PDF prints kana only). */
  reading: z.string().min(1),
  /** Usual kanji spelling, not taught by the PDF: only used to accept answers typed with an IME. */
  kanji: z.string().optional(),
  romaji: z.string().optional(),
  french: z.string().min(1),
  lessonId: id,
  category: z.string().optional(),
  source: sourceReferenceSchema,
});

export const conceptSchema = z.object({
  id,
  lessonId: id,
  label: z.string().min(1),
  /** Section of the lesson where the notion is taught (anchor on the lesson page). */
  sectionId: id.optional(),
});

/** How a typed answer is compared to the accepted answers. */
export const answerKindSchema = z.enum(["japanese", "romaji", "french", "free"]);

const exerciseBase = {
  id,
  lessonId: id,
  instruction: z.string().min(1),
  conceptIds: z.array(id).min(1),
  difficulty: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  source: sourceReferenceSchema,
  /** practice: exercises page only; exam: micro-exam pool only; both. */
  usage: z.enum(["practice", "exam", "both"]).default("both"),
  illustration: illustrationSchema.optional(),
  /** Japanese or French text the question is about. */
  prompt: z.string().optional(),
  promptRomaji: z.string().optional(),
  /** Text read aloud by the audio button (Japanese only). */
  audio: z.string().optional(),
  /** New words needed by the question that were not taught yet. */
  glossary: z.array(z.object({ japanese: z.string(), french: z.string() })).default([]),
};

export const correctionSchema = z.object({
  /**
   * Accepted answers. Patterns are supported: `(…)` optional part,
   * `[a|b]` alternatives. The first expansion is shown as the expected answer.
   */
  acceptedAnswers: z.array(z.string().min(1)).min(1),
  explanation: z.string().min(1),
  /** Rule reminded after the answer. */
  rule: z.string().optional(),
});

export const exerciseSchema = z.discriminatedUnion("type", [
  z.object({
    ...exerciseBase,
    type: z.literal("choice"),
    choices: z.array(z.string().min(1)).min(2),
    correction: correctionSchema,
  }),
  z.object({
    ...exerciseBase,
    type: z.literal("text"),
    answerKind: answerKindSchema,
    /** Open answers (free translation, personal answers): unknown answers are reported as « non reconnue ». */
    open: z.boolean().default(false),
    /** Numbers typed in figures (9じ, 2,000えん) are read before comparison. Disable when reading numbers is the goal. */
    acceptDigits: z.boolean().default(true),
    placeholder: z.string().optional(),
    correction: correctionSchema,
  }),
  z.object({
    ...exerciseBase,
    type: z.literal("fill"),
    /** Text with blanks written `{{0}}`, `{{1}}`… */
    template: z.string().regex(/\{\{\d+\}\}/),
    blanks: z.array(z.object({ accepted: z.array(z.string().min(1)).min(1), choices: z.array(z.string()).optional() })).min(1),
    correction: correctionSchema,
  }),
  z.object({
    ...exerciseBase,
    type: z.literal("order"),
    /** Tokens in the correct order (shuffled for display). */
    tokens: z.array(z.string().min(1)).min(2),
    /** Other accepted orders, as complete token arrays. */
    alternatives: z.array(z.array(z.string())).default([]),
    correction: correctionSchema,
  }),
  z.object({
    ...exerciseBase,
    type: z.literal("match"),
    pairs: z.array(z.object({ left: z.string().min(1), right: z.string().min(1) })).min(2),
    correction: correctionSchema,
  }),
  z.object({
    ...exerciseBase,
    type: z.literal("dialogue"),
    lines: z
      .array(
        z.union([
          z.object({ speaker: z.string(), japanese: z.string(), romaji: z.string().optional() }),
          z.object({
            speaker: z.string(),
            /** What the learner has to say, in French. */
            cue: z.string(),
            accepted: z.array(z.string().min(1)).min(1),
          }),
        ]),
      )
      .min(2),
    correction: correctionSchema,
  }),
  z.object({
    ...exerciseBase,
    type: z.literal("handwriting"),
    characterId: z.string(),
    correction: correctionSchema,
  }),
]);

export const lessonSchema = z.object({
  id,
  order: z.number().int().min(0),
  /** Display number (« Leçon 3 ») or null for the preliminary chapters. */
  number: z.number().int().nullable(),
  title: z.string().min(1),
  japaneseTitle: z.string().optional(),
  description: z.string().min(1),
  /** `missing`: announced in the PDF summary but absent from the file. */
  status: z.enum(["available", "missing"]),
  objectives: z.array(z.string()).default([]),
  prerequisiteIds: z.array(id).default([]),
  sections: z.array(lessonSectionSchema).default([]),
  vocabularyIds: z.array(id).default([]),
  exerciseIds: z.array(id).default([]),
  examId: id.nullable(),
  source: sourceReferenceSchema,
});

export const examSchema = z.object({
  id,
  lessonId: id,
  /** Pool of exercise ids; `questionCount` of them are drawn for each attempt. */
  questionIds: z.array(id).min(5),
  questionCount: z.number().int().min(5).max(10),
});

export const lessonModuleSchema = z.object({
  lesson: lessonSchema,
  vocabulary: z.array(vocabularySchema),
  concepts: z.array(conceptSchema),
  exercises: z.array(exerciseSchema),
  exam: examSchema.nullable(),
});
