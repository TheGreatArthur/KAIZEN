"use client";

import { bestExamScore, lessonState, markLessonViewed, setLessonDone } from "@/features/progress/progress";
import { updateProgress, useProgress } from "@/stores/progressStore";
import { useEffect } from "react";

import { CheckIcon } from "@/components/icons";

const LABEL = { new: "Non commencée", viewed: "En cours", completed: "Terminée" } as const;

/** Number disc of a lesson in the course list: outlined, half-filled when viewed, filled when completed. */
export function LessonMarker({ lessonId, number }: { lessonId: string; number: number | null }) {
  const progress = useProgress();
  const state = progress ? lessonState(progress, lessonId) : "new";
  const base = "grid h-11 w-11 shrink-0 place-items-center rounded-full text-sm font-semibold tabular-nums transition-colors";
  if (state === "completed")
    return (
      <span className={`${base} bg-accent-fill text-on-accent`} title={LABEL[state]}>
        <CheckIcon size={20} strokeWidth={2.4} />
      </span>
    );
  return (
    <span className={`${base} ${state === "viewed" ? "border-2 border-accent text-accent-ink" : "border border-line bg-card text-muted"}`} title={LABEL[state]}>
      {number ?? "・"}
    </span>
  );
}

/** Best exam score of a lesson, when the exam was taken. */
export function LessonBadge({ examId }: { lessonId?: string; examId: string | null }) {
  const progress = useProgress();
  if (!progress || !examId) return null;
  const best = bestExamScore(progress, examId);
  if (best === null) return null;
  const passed = best >= progress.preferences.examThreshold;
  return <span className={`chip ${passed ? "bg-success-soft! text-success-ink!" : ""}`}>Examen {best} %</span>;
}

/** Records the visit and lets the learner mark the lesson done (passing the exam also does). */
export function LessonTracker({ lessonId, title }: { lessonId: string; title: string }) {
  const progress = useProgress();
  useEffect(() => {
    updateProgress((p, now) => markLessonViewed(p, lessonId, now));
    updateProgress((p, now) => ({ ...p, lastActivity: { at: now.toISOString(), label: `Leçon : ${title}`, href: `/cours/${lessonId}` } }));
  }, [lessonId, title]);
  if (!progress) return null;
  const done = !!progress.lessons[lessonId]?.completedAt;
  return (
    <button
      type="button"
      aria-pressed={done}
      onClick={() => updateProgress((p, now) => setLessonDone(p, lessonId, !done, now))}
      className={`btn min-h-10! text-sm ${done ? "border-transparent! bg-success-soft! text-success-ink!" : ""}`}
    >
      <CheckIcon size={17} strokeWidth={done ? 2.4 : 1.8} />
      {done ? "Terminée" : "Marquer comme terminée"}
    </button>
  );
}
