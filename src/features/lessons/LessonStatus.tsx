"use client";

import { bestExamScore, lessonState, markLessonViewed, setLessonDone } from "@/features/progress/progress";
import { updateProgress, useProgress } from "@/stores/progressStore";
import { useEffect } from "react";

const LABEL = { new: "Non commencée", viewed: "Consultée", completed: "Terminée" } as const;

/** Status line of a lesson in the course list. */
export function LessonBadge({ lessonId, examId }: { lessonId: string; examId: string | null }) {
  const progress = useProgress();
  if (!progress) return null;
  const state = lessonState(progress, lessonId);
  const best = examId ? bestExamScore(progress, examId) : null;
  return (
    <span className="text-xs text-muted">
      {LABEL[state]}
      {best !== null && ` · examen : ${best} %`}
    </span>
  );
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
    <label className="flex min-h-11 items-center gap-2 text-sm">
      <input type="checkbox" checked={done} onChange={(e) => updateProgress((p, now) => setLessonDone(p, lessonId, e.target.checked, now))} />
      Leçon terminée
    </label>
  );
}
