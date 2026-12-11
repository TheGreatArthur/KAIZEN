import { describe, expect, it } from "vitest";
import { loadProgress, migrateFromV1, parseProgressDocument, PROGRESS_KEY } from "@/features/progress/migrations";
import {
  bestExamScore,
  createProgress,
  recordAnswer,
  recordExamAttempt,
  recordKanaReading,
  isKanaMastered,
  recurringErrors,
  setLessonDone,
  lessonState,
} from "@/features/progress/progress";
import { MemoryStore } from "@/lib/storage/keyValue";

const now = new Date("2026-03-01T10:00:00Z");

describe("progress document", () => {
  it("records answers, concept errors and reviews", () => {
    let p = createProgress(now);
    p = recordAnswer(p, { exerciseId: "x", conceptIds: ["c1"], answer: "a", status: "incorrect" }, now);
    p = recordAnswer(p, { exerciseId: "x", conceptIds: ["c1"], answer: "b", status: "correct" }, now);
    expect(p.exercises.x).toMatchObject({ attempts: 2, correct: 1, lastStatus: "correct" });
    expect(recurringErrors(p)[0]).toMatchObject({ conceptId: "c1", count: 1 });
    expect(p.review["exercise:x"].box).toBe(1);
  });

  it("does not schedule unrecognized answers", () => {
    const p = recordAnswer(createProgress(now), { exerciseId: "y", conceptIds: [], answer: "?", status: "unrecognized" }, now);
    expect(p.review["exercise:y"]).toBeUndefined();
  });

  it("keeps every exam attempt and the best score; passing completes the lesson", () => {
    let p = createProgress(now);
    const attempt = (id: string, score: number) => ({
      id,
      examId: "e",
      startedAt: now.toISOString(),
      finishedAt: now.toISOString(),
      answers: [],
      score,
      threshold: 80,
      passed: score >= 80,
    });
    p = recordExamAttempt(p, attempt("1", 60), "lecon-01", {}, now);
    expect(lessonState(p, "lecon-01")).toBe("new");
    p = recordExamAttempt(p, attempt("2", 90), "lecon-01", {}, now);
    p = recordExamAttempt(p, attempt("3", 70), "lecon-01", {}, now);
    expect(p.exams.e).toHaveLength(3);
    expect(bestExamScore(p, "e")).toBe(90);
    expect(lessonState(p, "lecon-01")).toBe("completed");
    p = setLessonDone(p, "lecon-01", false, now);
    expect(lessonState(p, "lecon-01")).not.toBe("completed");
  });

  it("masters a kana after three correct readings in a row", () => {
    let p = createProgress(now);
    for (const ok of [true, true, false, true, true]) p = recordKanaReading(p, "hira-a", ok, now);
    expect(isKanaMastered(p, "hira-a", "reading")).toBe(false);
    p = recordKanaReading(p, "hira-a", true, now);
    expect(isKanaMastered(p, "hira-a", "reading")).toBe(true);
  });
});

describe("migrations and import", () => {
  it("migrates the v1 keys without deleting them", () => {
    const store = new MemoryStore();
    store.setItem("kaizen:v1:userId", "u1");
    store.setItem(
      "kaizen:v1:u1:stats",
      JSON.stringify({
        "hira-ka": { attempts: 3, correct: 2, streak: 1, lastAttemptAt: now.toISOString(), byExercise: { reading: { attempts: 3, correct: 2, streak: 1 } } },
      }),
    );
    store.setItem(
      "kaizen:v1:u1:sessions",
      JSON.stringify([{ script: "hiragana", exercise: "calligraphy", startedAt: now.toISOString(), finishedAt: null, correct: 1, total: 2 }]),
    );
    store.setItem("kaizen:v1:selection:hiragana:reading", JSON.stringify(["a", "ka"]));
    const p = migrateFromV1(store, now)!;
    expect(p.kana["hira-ka"].reading).toEqual({ attempts: 3, correct: 2, streak: 1 });
    expect(p.kanaSessions[0].exercise).toBe("writing");
    expect(p.preferences.kanaSelection["hiragana:reading"]).toEqual(["a", "ka"]);
    expect(p.legacyUserId).toBe("u1");
    expect(loadProgress(store, now).progress.legacyUserId).toBe("u1");
    expect(store.getItem("kaizen:v1:u1:stats")).not.toBeNull();
  });

  it("sets a corrupted document aside instead of deleting it", () => {
    const store = new MemoryStore();
    store.setItem(PROGRESS_KEY, "{not json");
    const r = loadProgress(store, now);
    expect(r.warning).toBeDefined();
    expect(store.keys().some((k) => k.startsWith(`${PROGRESS_KEY}:corrupted:`))).toBe(true);
  });

  it("validates imports", () => {
    expect(parseProgressDocument(JSON.parse(JSON.stringify(createProgress(now)))).ok).toBe(true);
    expect(parseProgressDocument({ version: 99 })).toMatchObject({ ok: false });
    expect(parseProgressDocument({ version: 2, createdAt: "hier" })).toMatchObject({ ok: false });
    expect(parseProgressDocument("x")).toMatchObject({ ok: false });
  });
});
