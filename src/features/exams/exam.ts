import type { ExamAnswer, ExamAttempt } from "@/schemas/progress";
import type { Exercise, MicroExam } from "@/types/content";

/** Small deterministic PRNG (mulberry32) so draws are reproducible in tests. */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled<T>(items: T[], random: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Draws the questions of an attempt:
 * - `questionCount` questions from the exam pool;
 * - at least one new application (usage `exam`, never shown in practice);
 * - questions of the previous attempt are used last, so two attempts in a row differ.
 */
export function drawExamQuestions(exam: MicroExam, pool: Exercise[], previousIds: string[] = [], random: () => number = Math.random): Exercise[] {
  const byId = new Map(pool.map((e) => [e.id, e]));
  const candidates = exam.questionIds.map((id) => byId.get(id)).filter((e): e is Exercise => !!e);
  const previous = new Set(previousIds);
  const ordered = [
    ...shuffled(
      candidates.filter((e) => !previous.has(e.id)),
      random,
    ),
    ...shuffled(
      candidates.filter((e) => previous.has(e.id)),
      random,
    ),
  ];
  const count = Math.min(exam.questionCount, ordered.length);
  const picked = ordered.slice(0, count);
  if (!picked.some((e) => e.usage === "exam")) {
    const application = ordered.find((e) => e.usage === "exam");
    if (application) picked[picked.length - 1] = application;
  }
  return shuffled(picked, random);
}

export function scoreAnswers(answers: Pick<ExamAnswer, "status" | "selfValidated">[], threshold: number): { score: number; passed: boolean } {
  if (answers.length === 0) return { score: 0, passed: false };
  const correct = answers.filter((a) => a.status === "correct" || a.selfValidated).length;
  const score = Math.round((correct / answers.length) * 100);
  return { score, passed: score >= threshold };
}

export function buildAttempt(examId: string, startedAt: Date, finishedAt: Date, answers: ExamAnswer[], threshold: number): ExamAttempt {
  const { score, passed } = scoreAnswers(answers, threshold);
  return {
    id: `${examId}-${finishedAt.getTime().toString(36)}`,
    examId,
    startedAt: startedAt.toISOString(),
    finishedAt: finishedAt.toISOString(),
    answers,
    score,
    threshold,
    passed,
  };
}

/** Marks an unrecognized answer as accepted by the learner and recomputes the score. */
export function selfValidate(attempt: ExamAttempt, exerciseId: string, accepted: boolean): ExamAttempt {
  const answers = attempt.answers.map((a) => (a.exerciseId === exerciseId && a.status === "unrecognized" ? { ...a, selfValidated: accepted } : a));
  return { ...attempt, answers, ...scoreAnswers(answers, attempt.threshold) };
}

/** Concepts of the wrong answers, most frequent first. */
export function conceptsToReview(attempt: ExamAttempt, exercises: Map<string, Exercise>): string[] {
  const counts = new Map<string, number>();
  for (const a of attempt.answers) {
    if (a.status === "correct" || a.selfValidated) continue;
    for (const c of exercises.get(a.exerciseId)?.conceptIds ?? []) counts.set(c, (counts.get(c) ?? 0) + 1);
  }
  return [...counts.entries()].sort((x, y) => y[1] - x[1]).map(([c]) => c);
}
