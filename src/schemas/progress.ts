import { z } from "zod";

/**
 * Persisted progress document (localStorage). Versioned: every change of shape bumps
 * `PROGRESS_VERSION` and adds a migration in `src/features/progress/migrations.ts`.
 */
export const PROGRESS_VERSION = 2;

const iso = z.string().datetime({ offset: true });

export const answerStatusSchema = z.enum(["correct", "incorrect", "unrecognized"]);

export const exerciseRecordSchema = z.object({
  attempts: z.number().int().min(0),
  correct: z.number().int().min(0),
  lastStatus: answerStatusSchema,
  lastAnswer: z.string().max(500),
  lastAt: iso,
});

export const examAnswerSchema = z.object({
  exerciseId: z.string(),
  answer: z.string().max(500),
  status: answerStatusSchema,
  /** The learner accepted an unrecognized answer as correct after comparing with the correction. */
  selfValidated: z.boolean().default(false),
});

export const examAttemptSchema = z.object({
  id: z.string(),
  examId: z.string(),
  startedAt: iso,
  finishedAt: iso,
  answers: z.array(examAnswerSchema),
  /** Percentage 0–100. */
  score: z.number().min(0).max(100),
  threshold: z.number().min(0).max(100),
  passed: z.boolean(),
});

export const skillStatsSchema = z.object({
  attempts: z.number().int().min(0),
  correct: z.number().int().min(0),
  streak: z.number().int().min(0),
});

export const kanaRecordSchema = z.object({
  reading: skillStatsSchema.optional(),
  writing: skillStatsSchema.extend({ bestScore: z.number().min(0).max(100).default(0) }).optional(),
  lastAt: iso.nullable(),
});

export const reviewItemSchema = z.object({
  /** Leitner box 0–5; see `REVIEW_INTERVALS_DAYS`. */
  box: z.number().int().min(0).max(5),
  due: iso,
  lastAt: iso,
  lapses: z.number().int().min(0),
});

export const lessonRecordSchema = z.object({
  viewedAt: iso.optional(),
  completedAt: iso.optional(),
  /** Marked done by the learner rather than by passing the exam. */
  markedDone: z.boolean().default(false),
});

export const preferencesSchema = z.object({
  examThreshold: z.number().int().min(50).max(100).default(80),
  showRomaji: z.boolean().default(true),
  audio: z.boolean().default(true),
  handwritingTolerance: z.enum(["easy", "normal", "strict"]).default("normal"),
  /** Selected kana rows per exercise, e.g. `hiragana:reading` → ["a", "ka"]. */
  kanaSelection: z.record(z.array(z.string())).default({}),
});

export const kanaSessionSchema = z.object({
  script: z.enum(["hiragana", "katakana"]),
  exercise: z.enum(["reading", "writing"]),
  startedAt: iso,
  finishedAt: iso.nullable(),
  correct: z.number().int(),
  total: z.number().int(),
});

export const progressSchema = z.object({
  version: z.literal(PROGRESS_VERSION),
  createdAt: iso,
  updatedAt: iso,
  lastActivity: z
    .object({ at: iso, label: z.string(), href: z.string() })
    .nullable()
    .default(null),
  lessons: z.record(lessonRecordSchema).default({}),
  exercises: z.record(exerciseRecordSchema).default({}),
  exams: z.record(z.array(examAttemptSchema)).default({}),
  kana: z.record(kanaRecordSchema).default({}),
  kanaSessions: z.array(kanaSessionSchema).default([]),
  /** Errors per concept id: count of incorrect answers and last occurrence. */
  conceptErrors: z.record(z.object({ count: z.number().int().min(0), lastAt: iso })).default({}),
  review: z.record(reviewItemSchema).default({}),
  preferences: preferencesSchema.default({}),
  /** Anonymous id inherited from the v1 storage, kept for a future account link. */
  legacyUserId: z.string().optional(),
});

export type Progress = z.infer<typeof progressSchema>;
export type ExerciseRecord = z.infer<typeof exerciseRecordSchema>;
export type ExamAttempt = z.infer<typeof examAttemptSchema>;
export type ExamAnswer = z.infer<typeof examAnswerSchema>;
export type KanaRecord = z.infer<typeof kanaRecordSchema>;
export type ReviewItem = z.infer<typeof reviewItemSchema>;
export type Preferences = z.infer<typeof preferencesSchema>;
export type SkillStats = z.infer<typeof skillStatsSchema>;
export type AnswerStatusValue = z.infer<typeof answerStatusSchema>;
