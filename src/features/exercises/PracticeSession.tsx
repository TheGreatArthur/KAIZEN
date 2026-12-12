"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { READING_DICTIONARY } from "@/content";
import { recordAnswer, setLastActivity } from "@/features/progress/progress";
import { updateProgress, useProgress } from "@/stores/progressStore";
import type { Exercise } from "@/types/content";
import { Correction } from "./Correction";
import { emptyAnswer, evaluate, type Evaluation, isAnswered } from "./evaluate";
import { ExerciseInput, ExercisePrompt } from "./ExerciseInput";

const TYPE_LABEL: Record<Exercise["type"], string> = {
  choice: "QCM",
  text: "Réponse écrite",
  fill: "Texte à trous",
  order: "Remise en ordre",
  match: "Association",
  dialogue: "Dialogue",
  handwriting: "Tracé",
};

/**
 * Practice of a lesson: one exercise at a time, correction right after each answer.
 * Exercises can be taken in any order (list) and retried.
 */
export function PracticeSession({
  lessonId,
  lessonTitle,
  exercises,
  examHref,
}: {
  lessonId: string;
  lessonTitle: string;
  exercises: Exercise[];
  examHref: string | null;
}) {
  const progress = useProgress();
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState(() => emptyAnswer(exercises[0]));
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const exercise = exercises[index];

  useEffect(() => {
    updateProgress((p, now) => setLastActivity(p, `Exercices : ${lessonTitle}`, `/cours/${lessonId}/exercices`, now));
  }, [lessonId, lessonTitle]);

  const go = (i: number) => {
    setIndex(i);
    setAnswer(emptyAnswer(exercises[i]));
    setEvaluation(null);
    requestAnimationFrame(() => heading.current?.focus());
  };

  const validate = () => {
    if (evaluation || !isAnswered(exercise, answer)) return;
    const ev = evaluate(exercise, answer, READING_DICTIONARY);
    setEvaluation(ev);
    updateProgress((p, now) => recordAnswer(p, { exerciseId: exercise.id, conceptIds: exercise.conceptIds, answer: ev.summary, status: ev.status }, now));
  };

  const record = progress?.exercises[exercise.id];
  const done = exercises.filter((e) => progress?.exercises[e.id]?.lastStatus === "correct").length;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_16rem]">
      <section className="card flex flex-col gap-4 p-4 sm:p-6" aria-labelledby="exercise-heading">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
          <h2 id="exercise-heading" ref={heading} tabIndex={-1} className="font-semibold text-ink">
            Exercice {index + 1} / {exercises.length}
          </h2>
          <span>{TYPE_LABEL[exercise.type]}</span>
        </div>
        <ExercisePrompt exercise={exercise} showRomaji={progress?.preferences.showRomaji ?? true} />
        <form
          onSubmit={(ev) => {
            ev.preventDefault();
            if (evaluation) {
              if (index + 1 < exercises.length) go(index + 1);
            } else validate();
          }}
          className="flex flex-col gap-4"
        >
          <ExerciseInput
            showRomaji={progress?.preferences.showRomaji ?? true}
            key={exercise.id}
            exercise={exercise}
            value={answer}
            onChange={setAnswer}
            disabled={!!evaluation}
            tolerance={progress?.preferences.handwritingTolerance ?? "normal"}
            onSubmit={validate}
          />
          <div aria-live="polite">
            {evaluation && (
              <Correction showRomaji={progress?.preferences.showRomaji ?? true} exercise={exercise} evaluation={evaluation} given={evaluation.summary} />
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {!evaluation ? (
              <button type="submit" className="btn-primary" disabled={!isAnswered(exercise, answer)}>
                Valider
              </button>
            ) : (
              <>
                <button type="button" className="btn" onClick={() => go(index)}>
                  Réessayer
                </button>
                {index + 1 < exercises.length ? (
                  <button type="submit" className="btn-primary">
                    Exercice suivant
                  </button>
                ) : (
                  examHref && (
                    <Link href={examHref} className="btn-primary">
                      Passer le micro-examen
                    </Link>
                  )
                )}
              </>
            )}
            {!evaluation && index + 1 < exercises.length && (
              <button type="button" className="btn" onClick={() => go(index + 1)}>
                Passer
              </button>
            )}
          </div>
          {record && !evaluation && (
            <p className="text-xs text-muted">
              Déjà tenté {record.attempts} fois, {record.correct} réussite{record.correct > 1 ? "s" : ""}.
            </p>
          )}
        </form>
      </section>
      <nav aria-label="Liste des exercices" className="card p-3">
        <p className="mb-2 text-sm font-semibold">
          {done} / {exercises.length} réussis
        </p>
        <ol className="grid max-h-[60vh] grid-cols-6 gap-1 overflow-y-auto sm:grid-cols-10 lg:grid-cols-5">
          {exercises.map((e, i) => {
            const s = progress?.exercises[e.id]?.lastStatus;
            const color = s === "correct" ? "bg-success-soft" : s === "incorrect" ? "bg-error-soft" : s === "unrecognized" ? "bg-warning-soft" : "";
            return (
              <li key={e.id}>
                <button
                  type="button"
                  onClick={() => go(i)}
                  aria-current={i === index ? "step" : undefined}
                  aria-label={`Exercice ${i + 1}${s ? ` (${s === "correct" ? "réussi" : s === "incorrect" ? "à revoir" : "non reconnu"})` : ""}`}
                  className={`h-11 w-full rounded-md border text-sm tabular-nums ${i === index ? "border-accent font-bold" : "border-line"} ${color}`}
                >
                  {i + 1}
                </button>
              </li>
            );
          })}
        </ol>
      </nav>
    </div>
  );
}
