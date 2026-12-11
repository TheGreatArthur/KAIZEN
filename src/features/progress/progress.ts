import { reviewKey, scheduleReview } from "@/features/review/srs";
import {
  type AnswerStatusValue,
  type ExamAttempt,
  type Preferences,
  PROGRESS_VERSION,
  type Progress,
  preferencesSchema,
  type SkillStats,
} from "@/schemas/progress";

/** A kana is considered mastered after this many consecutive right answers in a skill. */
export const MASTERY_STREAK = 3;
const MAX_KANA_SESSIONS = 100;
const MAX_EXAM_ATTEMPTS = 50;

export function createProgress(now: Date): Progress {
  const at = now.toISOString();
  return {
    version: PROGRESS_VERSION,
    createdAt: at,
    updatedAt: at,
    lastActivity: null,
    lessons: {},
    exercises: {},
    exams: {},
    kana: {},
    kanaSessions: [],
    conceptErrors: {},
    review: {},
    preferences: preferencesSchema.parse({}),
  };
}

function touch(p: Progress, now: Date): Progress {
  return { ...p, updatedAt: now.toISOString() };
}

export function setLastActivity(p: Progress, label: string, href: string, now: Date): Progress {
  return touch({ ...p, lastActivity: { at: now.toISOString(), label, href } }, now);
}

export function markLessonViewed(p: Progress, lessonId: string, now: Date): Progress {
  const prev = p.lessons[lessonId];
  if (prev?.viewedAt) return p;
  return touch({ ...p, lessons: { ...p.lessons, [lessonId]: { ...(prev ?? { markedDone: false }), viewedAt: now.toISOString() } } }, now);
}

export function setLessonDone(p: Progress, lessonId: string, done: boolean, now: Date): Progress {
  const prev = p.lessons[lessonId] ?? { markedDone: false };
  const next = done
    ? { ...prev, markedDone: true, completedAt: prev.completedAt ?? now.toISOString() }
    : { viewedAt: prev.viewedAt, markedDone: false };
  return touch({ ...p, lessons: { ...p.lessons, [lessonId]: next } }, now);
}

export interface AnswerEvent {
  exerciseId: string;
  conceptIds: string[];
  answer: string;
  status: AnswerStatusValue;
}

/** Records a practice (or review) answer: exercise stats, review schedule and concept errors. */
export function recordAnswer(p: Progress, e: AnswerEvent, now: Date): Progress {
  const at = now.toISOString();
  const prev = p.exercises[e.exerciseId];
  const correct = e.status === "correct";
  const exercises = {
    ...p.exercises,
    [e.exerciseId]: {
      attempts: (prev?.attempts ?? 0) + 1,
      correct: (prev?.correct ?? 0) + (correct ? 1 : 0),
      lastStatus: e.status,
      lastAnswer: e.answer.slice(0, 500),
      lastAt: at,
    },
  };
  // Unrecognized answers are neither rewarded nor penalized in the review schedule.
  const key = reviewKey("exercise", e.exerciseId);
  const review = e.status === "unrecognized" ? p.review : { ...p.review, [key]: scheduleReview(p.review[key], correct, now) };
  const conceptErrors = { ...p.conceptErrors };
  if (e.status === "incorrect") {
    for (const c of e.conceptIds) conceptErrors[c] = { count: (conceptErrors[c]?.count ?? 0) + 1, lastAt: at };
  }
  return touch({ ...p, exercises, review, conceptErrors }, now);
}

export function recordExamAttempt(
  p: Progress,
  attempt: ExamAttempt,
  lessonId: string,
  conceptsByExercise: Record<string, string[]>,
  now: Date,
): Progress {
  let next: Progress = {
    ...p,
    exams: { ...p.exams, [attempt.examId]: [...(p.exams[attempt.examId] ?? []), attempt].slice(-MAX_EXAM_ATTEMPTS) },
  };
  for (const a of attempt.answers) {
    const status = a.selfValidated ? "correct" : a.status;
    next = recordAnswer(next, { exerciseId: a.exerciseId, conceptIds: conceptsByExercise[a.exerciseId] ?? [], answer: a.answer, status }, now);
  }
  if (attempt.passed) {
    const prev = next.lessons[lessonId] ?? { markedDone: false };
    next = { ...next, lessons: { ...next.lessons, [lessonId]: { ...prev, completedAt: prev.completedAt ?? now.toISOString() } } };
  }
  return touch(next, now);
}

/** Replaces a stored attempt (self-validation of unrecognized answers on the results screen). */
export function updateExamAttempt(p: Progress, attempt: ExamAttempt, lessonId: string, now: Date): Progress {
  const list = (p.exams[attempt.examId] ?? []).map((a) => (a.id === attempt.id ? attempt : a));
  let next: Progress = { ...p, exams: { ...p.exams, [attempt.examId]: list } };
  if (attempt.passed) {
    const prev = next.lessons[lessonId] ?? { markedDone: false };
    next = { ...next, lessons: { ...next.lessons, [lessonId]: { ...prev, completedAt: prev.completedAt ?? now.toISOString() } } };
  }
  return touch(next, now);
}

function applySkill(prev: SkillStats | undefined, correct: boolean): SkillStats {
  const s = prev ?? { attempts: 0, correct: 0, streak: 0 };
  return { attempts: s.attempts + 1, correct: s.correct + (correct ? 1 : 0), streak: correct ? s.streak + 1 : 0 };
}

export function recordKanaReading(p: Progress, characterId: string, correct: boolean, now: Date): Progress {
  const prev = p.kana[characterId] ?? { lastAt: null };
  const key = reviewKey("kana", characterId);
  return touch(
    {
      ...p,
      kana: { ...p.kana, [characterId]: { ...prev, reading: applySkill(prev.reading, correct), lastAt: now.toISOString() } },
      review: { ...p.review, [key]: scheduleReview(p.review[key], correct, now) },
    },
    now,
  );
}

export function recordKanaWriting(p: Progress, characterId: string, passed: boolean, score: number, now: Date): Progress {
  const prev = p.kana[characterId] ?? { lastAt: null };
  const writing = { ...applySkill(prev.writing, passed), bestScore: Math.max(prev.writing?.bestScore ?? 0, score) };
  return touch({ ...p, kana: { ...p.kana, [characterId]: { ...prev, writing, lastAt: now.toISOString() } } }, now);
}

export function recordKanaSession(
  p: Progress,
  session: { script: "hiragana" | "katakana"; exercise: "reading" | "writing"; startedAt: string; correct: number; total: number },
  now: Date,
): Progress {
  const entry = { ...session, finishedAt: now.toISOString() };
  return touch({ ...p, kanaSessions: [...p.kanaSessions, entry].slice(-MAX_KANA_SESSIONS) }, now);
}

export function setPreferences(p: Progress, patch: Partial<Preferences>, now: Date): Progress {
  return touch({ ...p, preferences: { ...p.preferences, ...patch } }, now);
}

/* ------------------------------ Selectors ------------------------------ */

export function bestExamScore(p: Progress, examId: string): number | null {
  const attempts = p.exams[examId];
  if (!attempts?.length) return null;
  return Math.max(...attempts.map((a) => a.score));
}

export type LessonState = "new" | "viewed" | "completed";

export function lessonState(p: Progress, lessonId: string): LessonState {
  const l = p.lessons[lessonId];
  if (l?.completedAt) return "completed";
  return l?.viewedAt ? "viewed" : "new";
}

export function isKanaMastered(p: Progress, characterId: string, skill: "reading" | "writing"): boolean {
  return (p.kana[characterId]?.[skill]?.streak ?? 0) >= MASTERY_STREAK;
}

export function isKanaStudied(p: Progress, characterId: string): boolean {
  const k = p.kana[characterId];
  return !!(k?.reading?.attempts || k?.writing?.attempts);
}

/** Concepts with the most errors, most frequent first. */
export function recurringErrors(p: Progress, limit = 10): { conceptId: string; count: number; lastAt: string }[] {
  return Object.entries(p.conceptErrors)
    .map(([conceptId, v]) => ({ conceptId, ...v }))
    .sort((a, b) => b.count - a.count || b.lastAt.localeCompare(a.lastAt))
    .slice(0, limit);
}
