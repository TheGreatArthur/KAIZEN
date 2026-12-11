"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { getConcept, READING_DICTIONARY } from "@/content";
import { Correction, STATUS_LABEL } from "@/features/exercises/Correction";
import { type AnswerValue, emptyAnswer, evaluate, type Evaluation } from "@/features/exercises/evaluate";
import { ExerciseInput, ExercisePrompt } from "@/features/exercises/ExerciseInput";
import { bestExamScore, recordExamAttempt, setLastActivity, updateExamAttempt } from "@/features/progress/progress";
import type { ExamAttempt } from "@/schemas/progress";
import { getProgressSnapshot, updateProgress, useProgress } from "@/stores/progressStore";
import type { Exercise, MicroExam } from "@/types/content";
import { buildAttempt, conceptsToReview, drawExamQuestions, selfValidate } from "./exam";

interface Props {
  exam: MicroExam;
  lessonId: string;
  lessonTitle: string;
  pool: Exercise[];
}

type Phase =
  | { name: "intro" }
  | { name: "running"; questions: Exercise[]; answers: AnswerValue[]; index: number; startedAt: Date }
  | { name: "results"; questions: Exercise[]; evaluations: Evaluation[]; attempt: ExamAttempt };

/**
 * Micro-exam: questions drawn from the lesson pool, no correction before the end, then a
 * results screen with score, errors, explanations, notions to review and a restart button.
 * The exam can be taken without any practice.
 */
export function ExamSession({ exam, lessonId, lessonTitle, pool }: Props) {
  const progress = useProgress();
  const [phase, setPhase] = useState<Phase>({ name: "intro" });
  const heading = useRef<HTMLHeadingElement>(null);
  const byId = useMemo(() => new Map(pool.map((e) => [e.id, e])), [pool]);
  const threshold = progress?.preferences.examThreshold ?? 80;
  const attempts = progress?.exams[exam.id] ?? [];
  const best = progress ? bestExamScore(progress, exam.id) : null;

  const step = phase.name === "running" ? `running-${phase.index}` : phase.name;
  useEffect(() => {
    if (step !== "intro") heading.current?.focus();
  }, [step]);

  const start = () => {
    const last = getProgressSnapshot().exams[exam.id]?.at(-1);
    const questions = drawExamQuestions(exam, pool, last?.answers.map((a) => a.exerciseId) ?? []);
    updateProgress((p, now) => setLastActivity(p, `Micro-examen : ${lessonTitle}`, `/cours/${lessonId}/examen`, now));
    setPhase({ name: "running", questions, answers: questions.map(emptyAnswer), index: 0, startedAt: new Date() });
  };

  const finish = (questions: Exercise[], answers: AnswerValue[], startedAt: Date) => {
    const evaluations = questions.map((q, i) => evaluate(q, answers[i], READING_DICTIONARY));
    const attempt = buildAttempt(
      exam.id,
      startedAt,
      new Date(),
      evaluations.map((ev, i) => ({ exerciseId: questions[i].id, answer: ev.summary.slice(0, 500), status: ev.status, selfValidated: false })),
      threshold,
    );
    const concepts = Object.fromEntries(questions.map((q) => [q.id, q.conceptIds]));
    updateProgress((p, now) => recordExamAttempt(p, attempt, lessonId, concepts, now));
    setPhase({ name: "results", questions, evaluations, attempt });
  };

  if (phase.name === "intro") {
    return (
      <section className="card flex flex-col gap-3 p-4 sm:p-6" aria-labelledby="exam-heading">
        <h2 id="exam-heading" ref={heading} tabIndex={-1} className="text-xl font-bold">
          Micro-examen
        </h2>
        <ul className="list-disc pl-5 text-sm">
          <li>
            {exam.questionCount} questions tirées parmi {exam.questionIds.length}, dont au moins une application nouvelle.
          </li>
          <li>Les corrections s&apos;affichent à la fin seulement.</li>
          <li>Seuil de réussite : {threshold} % (modifiable dans les paramètres).</li>
          <li>L&apos;entraînement préalable n&apos;est pas obligatoire.</li>
        </ul>
        {attempts.length > 0 && (
          <p className="text-sm">
            {attempts.length} tentative{attempts.length > 1 ? "s" : ""}, meilleur score : <strong>{best} %</strong>.
          </p>
        )}
        <button type="button" className="btn-primary self-start" onClick={start} disabled={!progress}>
          Commencer l&apos;examen
        </button>
        {attempts.length > 0 && (
          <details className="text-sm">
            <summary className="cursor-pointer">Historique des tentatives</summary>
            <ol className="mt-2 flex flex-col gap-1">
              {[...attempts].reverse().map((a) => (
                <li key={a.id}>
                  {new Date(a.finishedAt).toLocaleString("fr-FR")} : {a.score} % {a.passed ? "(réussi)" : "(non réussi)"}
                </li>
              ))}
            </ol>
          </details>
        )}
      </section>
    );
  }

  if (phase.name === "running") {
    const { questions, answers, index, startedAt } = phase;
    const q = questions[index];
    const setAnswer = (v: AnswerValue) => setPhase({ ...phase, answers: answers.map((a, i) => (i === index ? v : a)) });
    const last = index + 1 >= questions.length;
    const next = () => (last ? finish(questions, answers, startedAt) : setPhase({ ...phase, index: index + 1 }));
    return (
      <section className="card flex flex-col gap-4 p-4 sm:p-6" aria-labelledby="exam-heading">
        <div className="flex items-center justify-between gap-2">
          <h2 id="exam-heading" ref={heading} tabIndex={-1} className="font-semibold">
            Question {index + 1} / {questions.length}
          </h2>
          <span className="text-sm text-muted">Correction à la fin</span>
        </div>
        <div
          role="progressbar"
          aria-label="Avancement de l'examen"
          aria-valuemin={0}
          aria-valuemax={questions.length}
          aria-valuenow={index}
          className="h-1.5 rounded-full bg-card-muted"
        >
          <div className="h-full rounded-full bg-accent" style={{ width: `${(index / questions.length) * 100}%` }} />
        </div>
        <ExercisePrompt exercise={q} showRomaji={progress?.preferences.showRomaji ?? true} />
        <form
          onSubmit={(ev) => {
            ev.preventDefault();
            next();
          }}
          className="flex flex-col gap-4"
        >
          <ExerciseInput
            key={q.id}
            exercise={q}
            value={answers[index]}
            onChange={setAnswer}
            disabled={false}
            tolerance={progress?.preferences.handwritingTolerance ?? "normal"}
          />
          <div className="flex flex-wrap gap-2">
            {index > 0 && (
              <button type="button" className="btn" onClick={() => setPhase({ ...phase, index: index - 1 })}>
                Précédente
              </button>
            )}
            <button type="submit" className="btn-primary">
              {last ? "Terminer et voir la correction" : "Question suivante"}
            </button>
          </div>
        </form>
      </section>
    );
  }

  const { questions, evaluations, attempt } = phase;
  const review = conceptsToReview(attempt, byId);
  const toggle = (exerciseId: string, accepted: boolean) => {
    const updated = selfValidate(attempt, exerciseId, accepted);
    updateProgress((p, now) => updateExamAttempt(p, updated, lessonId, now));
    setPhase({ ...phase, attempt: updated });
  };
  const wrong = questions.filter((q, i) => evaluations[i].status !== "correct" && !attempt.answers[i].selfValidated).length;

  return (
    <section className="flex flex-col gap-4" aria-labelledby="exam-heading">
      <div className={`card p-4 sm:p-6 ${attempt.passed ? "border-success" : "border-error"}`}>
        <h2 id="exam-heading" ref={heading} tabIndex={-1} className="text-xl font-bold">
          Résultat : {attempt.score} %
        </h2>
        <p>
          {attempt.passed ? "Examen réussi" : "Examen non réussi"} (seuil {attempt.threshold} %). {questions.length - wrong} bonne
          {questions.length - wrong > 1 ? "s" : ""} réponse{questions.length - wrong > 1 ? "s" : ""} sur {questions.length}.
        </p>
        <p className="text-sm text-muted">Meilleur score : {best ?? attempt.score} %.</p>
        {review.length > 0 && (
          <div className="mt-3">
            <p className="font-semibold">Notions à revoir</p>
            <ul className="list-disc pl-5 text-sm">
              {review.map((c) => {
                const concept = getConcept(c);
                return (
                  <li key={c}>
                    {concept?.sectionId ? (
                      <Link className="underline" href={`/cours/${concept.lessonId}#${concept.sectionId}`}>
                        {concept.label}
                      </Link>
                    ) : (
                      (concept?.label ?? c)
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        )}
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className="btn-primary" onClick={start}>
            Recommencer
          </button>
          <Link className="btn" href={`/cours/${lessonId}`}>
            Revoir la leçon
          </Link>
          <Link className="btn" href={`/cours/${lessonId}/exercices`}>
            S&apos;entraîner
          </Link>
        </div>
      </div>
      <h3 className="text-lg font-semibold">Correction détaillée</h3>
      <ol className="flex flex-col gap-3">
        {questions.map((q, i) => {
          const ev = evaluations[i];
          const a = attempt.answers[i];
          return (
            <li key={q.id} className="card flex flex-col gap-2 p-4">
              <p className="text-sm text-muted">
                Question {i + 1} · {a.selfValidated ? "acceptée par vous" : STATUS_LABEL[ev.status]}
              </p>
              <ExercisePrompt exercise={q} showRomaji={progress?.preferences.showRomaji ?? true} />
              <Correction exercise={q} evaluation={ev} given={ev.summary || "(sans réponse)"} />
              {ev.status === "unrecognized" && (
                <label className="flex min-h-11 items-center gap-2 text-sm">
                  <input type="checkbox" checked={a.selfValidated} onChange={(e) => toggle(q.id, e.target.checked)} />
                  Ma réponse est équivalente à la correction : la compter juste
                </label>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
