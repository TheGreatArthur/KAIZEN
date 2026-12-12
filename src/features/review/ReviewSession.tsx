"use client";

import Link from "next/link";
import { useState } from "react";
import { getExercise, getLesson, READING_DICTIONARY } from "@/content";
import { findCharacter } from "@/content/kana";
import { Correction } from "@/features/exercises/Correction";
import { emptyAnswer, evaluate, type Evaluation, isAnswered } from "@/features/exercises/evaluate";
import { ExerciseInput, ExercisePrompt } from "@/features/exercises/ExerciseInput";
import { isCorrectAnswer } from "@/features/kana/reading/romajiAnswer";
import { recordAnswer, recordKanaReading } from "@/features/progress/progress";
import { getProgressSnapshot, updateProgress, useProgress } from "@/stores/progressStore";
import type { Character } from "@/types/kana";
import type { Exercise } from "@/types/content";
import { describeBox, dueItems, parseReviewKey, REVIEW_INTERVALS_DAYS } from "./srs";

const SESSION_SIZE = 20;

type Item = { key: string; kind: "exercise"; exercise: Exercise } | { key: string; kind: "kana"; character: Character };

function resolve(key: string): Item | null {
  const parsed = parseReviewKey(key);
  if (!parsed) return null;
  if (parsed.kind === "kana") {
    const c = findCharacter(parsed.id);
    return c && c.quizzable ? { key, kind: "kana", character: c } : null;
  }
  const e = getExercise(parsed.kind === "vocab" ? `vocab-${parsed.id}` : parsed.id);
  return e ? { key, kind: "exercise", exercise: e } : null;
}

export function dueReviewItems(): Item[] {
  return dueItems(getProgressSnapshot().review, new Date())
    .map(([k]) => resolve(k))
    .filter((i): i is Item => !!i);
}

function KanaReview({ character, onDone }: { character: Character; onDone: () => void }) {
  const [value, setValue] = useState("");
  const [result, setResult] = useState<boolean | null>(null);
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (result !== null) return onDone();
        if (!value.trim()) return;
        const ok = isCorrectAnswer(character, value);
        setResult(ok);
        updateProgress((p, now) => recordKanaReading(p, character.id, ok, now));
      }}
    >
      <p className="font-medium">Comment se lit ce kana ?</p>
      <p lang="ja" className="font-jp text-6xl">
        {character.char}
      </p>
      <input
        className="field"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        readOnly={result !== null}
        autoComplete="off"
        autoCapitalize="none"
        autoFocus
        aria-label="Lecture en romaji"
      />
      <div aria-live="polite">
        {result !== null && (
          <p className={`rounded-lg p-3 ${result ? "bg-success-soft" : "bg-error-soft"}`}>
            {result ? "Correct" : "Incorrect"} : {character.char} se lit « {character.romaji.join(" » ou « ")} ».
          </p>
        )}
      </div>
      <button type="submit" className="btn-primary self-start" disabled={result === null && !value.trim()}>
        {result === null ? "Valider" : "Suivant"}
      </button>
    </form>
  );
}

function ExerciseReview({ exercise, onDone }: { exercise: Exercise; onDone: () => void }) {
  const progress = useProgress();
  const [answer, setAnswer] = useState(() => emptyAnswer(exercise));
  const [ev, setEv] = useState<Evaluation | null>(null);
  const validate = () => {
    if (ev || !isAnswered(exercise, answer)) return;
    const r = evaluate(exercise, answer, READING_DICTIONARY);
    setEv(r);
    updateProgress((p, now) => recordAnswer(p, { exerciseId: exercise.id, conceptIds: exercise.conceptIds, answer: r.summary, status: r.status }, now));
  };
  const lesson = getLesson(exercise.lessonId);
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (ev) onDone();
        else validate();
      }}
    >
      {lesson && (
        <p className="text-sm text-muted">
          <Link className="underline" href={`/cours/${lesson.id}`}>
            {lesson.title}
          </Link>
        </p>
      )}
      <ExercisePrompt exercise={exercise} showRomaji={progress?.preferences.showRomaji ?? true} />
      <ExerciseInput
        showRomaji={progress?.preferences.showRomaji ?? true}
        exercise={exercise}
        value={answer}
        onChange={setAnswer}
        disabled={!!ev}
        tolerance={progress?.preferences.handwritingTolerance ?? "normal"}
        onSubmit={validate}
      />
      <div aria-live="polite">
        {ev && <Correction showRomaji={progress?.preferences.showRomaji ?? true} exercise={exercise} evaluation={ev} given={ev.summary} />}
      </div>
      <button type="submit" className="btn-primary self-start" disabled={!ev && !isAnswered(exercise, answer)}>
        {ev ? "Suivant" : "Valider"}
      </button>
    </form>
  );
}

/**
 * Review of due items (Leitner boxes, see srs.ts): failed items come back the same day,
 * successful ones after 1, 3, 7, 14 then 30 days.
 */
export function ReviewSession() {
  const progress = useProgress();
  const [queue, setQueue] = useState<Item[] | null>(null);
  const [index, setIndex] = useState(0);

  if (!progress) return <p className="text-muted">Chargement…</p>;
  const due = dueItems(progress.review, new Date());
  const total = Object.keys(progress.review).length;

  if (!queue || index >= queue.length) {
    const boxes = REVIEW_INTERVALS_DAYS.map((_, b) => Object.values(progress.review).filter((i) => i.box === b).length);
    return (
      <div className="flex flex-col gap-4">
        {queue && (
          <p className="card p-4">
            Session terminée : {queue.length} élément{queue.length > 1 ? "s" : ""} revu{queue.length > 1 ? "s" : ""}.
          </p>
        )}
        <section className="card flex flex-col gap-3 p-4">
          <p>
            <strong>{due.length}</strong> élément{due.length > 1 ? "s" : ""} à réviser maintenant sur {total} suivi{total > 1 ? "s" : ""}.
          </p>
          {due.length > 0 ? (
            <button
              type="button"
              className="btn-primary self-start"
              onClick={() => {
                setQueue(dueReviewItems().slice(0, SESSION_SIZE));
                setIndex(0);
              }}
            >
              Réviser ({Math.min(due.length, SESSION_SIZE)})
            </button>
          ) : (
            <p className="text-sm text-muted">Rien à réviser pour l&apos;instant.</p>
          )}
          <details className="text-sm">
            <summary className="cursor-pointer">Fonctionnement</summary>
            <p className="mt-2">
              Chaque exercice ou kana pratiqué entre dans une boîte. Une erreur le remet dans la boîte 0 (révision le jour même) ; une bonne réponse le fait
              passer à la boîte suivante. Les réponses « non reconnues » ne changent pas la boîte.
            </p>
            <ul className="mt-2">
              {boxes.map((n, b) => (
                <li key={b}>
                  Boîte {b} ({describeBox(b)}) : {n}
                </li>
              ))}
            </ul>
          </details>
        </section>
      </div>
    );
  }

  const item = queue[index];
  const next = () => setIndex(index + 1);
  return (
    <section className="card flex flex-col gap-3 p-4 sm:p-6">
      <div className="flex justify-between text-sm text-muted">
        <span>
          Révision {index + 1} / {queue.length}
        </span>
        <button type="button" className="btn text-sm" onClick={() => setQueue(null)}>
          Arrêter
        </button>
      </div>
      {item.kind === "kana" ? (
        <KanaReview key={item.key} character={item.character} onDone={next} />
      ) : (
        <ExerciseReview key={item.key} exercise={item.exercise} onDone={next} />
      )}
    </section>
  );
}
