import { describe, expect, it } from "vitest";
import { MODULES } from "@/content";
import { buildAttempt, conceptsToReview, drawExamQuestions, scoreAnswers, seededRandom, selfValidate } from "@/features/exams/exam";

const withExam = MODULES.filter((m) => m.exam);

describe("micro-exam draw", () => {
  it.each(withExam.map((m) => [m.lesson.id, m] as const))("%s: size, new application, varied", (_, m) => {
    const exam = m.exam!;
    for (let seed = 1; seed <= 20; seed++) {
      const qs = drawExamQuestions(exam, m.exercises, [], seededRandom(seed));
      expect(qs).toHaveLength(exam.questionCount);
      expect(new Set(qs.map((q) => q.id)).size).toBe(qs.length);
      expect(qs.some((q) => q.usage === "exam")).toBe(true);
      expect(qs.every((q) => q.lessonId === m.lesson.id)).toBe(true);
    }
    const first = drawExamQuestions(exam, m.exercises, [], seededRandom(7)).map((q) => q.id);
    const second = drawExamQuestions(exam, m.exercises, first, seededRandom(8)).map((q) => q.id);
    expect(second).not.toEqual(first);
  });
});

describe("scoring", () => {
  it("uses the threshold and counts self-validated answers", () => {
    const answers = [
      { status: "correct", selfValidated: false },
      { status: "correct", selfValidated: false },
      { status: "correct", selfValidated: false },
      { status: "correct", selfValidated: false },
      { status: "unrecognized", selfValidated: false },
    ] as const;
    expect(scoreAnswers([...answers], 80)).toEqual({ score: 80, passed: true });
    expect(scoreAnswers([...answers], 90)).toEqual({ score: 80, passed: false });

    const attempt = buildAttempt(
      "x",
      new Date(0),
      new Date(1000),
      answers.map((a, i) => ({ exerciseId: `e${i}`, answer: "", status: a.status, selfValidated: false })),
      90,
    );
    expect(attempt.passed).toBe(false);
    const validated = selfValidate(attempt, "e4", true);
    expect(validated.score).toBe(100);
    expect(validated.passed).toBe(true);
  });

  it("lists concepts of wrong answers first by frequency", () => {
    const m = MODULES.find((x) => x.lesson.id === "lecon-01")!;
    const [a, b] = m.exercises;
    const attempt = buildAttempt(
      "l",
      new Date(),
      new Date(),
      [
        { exerciseId: a.id, answer: "", status: "incorrect", selfValidated: false },
        { exerciseId: b.id, answer: "", status: "correct", selfValidated: false },
      ],
      80,
    );
    expect(conceptsToReview(attempt, new Map(m.exercises.map((e) => [e.id, e])))).toEqual(a.conceptIds);
  });
});
