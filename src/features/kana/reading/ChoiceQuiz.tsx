"use client";

import { useEffect, useRef, useState } from "react";
import { SpeakButton } from "@/components/SpeakButton";
import type { Character } from "@/types/kana";
import { buildChoiceQuestions, type ChoiceDirection } from "./choices";
import { scorePercent } from "./quiz";

interface Props {
  selection: Character[];
  pool: Character[];
  direction: ChoiceDirection;
  onAnswer: (c: Character, correct: boolean, answer: string) => void;
  onFinish: (correct: number, total: number) => void;
  onBack: () => void;
}

/** Multiple-choice kana reading, in both directions, with immediate correction. Keys 1–4 select an option. */
export function ChoiceQuiz({ selection, pool, direction, onAnswer, onFinish, onBack }: Props) {
  const [questions] = useState(() => buildChoiceQuestions(selection, pool));
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<Character | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const nextRef = useRef<HTMLButtonElement>(null);
  const q = questions[index];

  const label = (c: Character) => (direction === "kana-to-romaji" ? c.romaji[0] : c.char);

  const pick = (c: Character) => {
    if (picked) return;
    const correct = c.id === q.character.id;
    setPicked(c);
    if (correct) setScore((s) => s + 1);
    onAnswer(q.character, correct, label(c));
  };

  const next = () => {
    if (index + 1 >= questions.length) {
      setDone(true);
      onFinish(score, questions.length);
      return;
    }
    setIndex(index + 1);
    setPicked(null);
  };

  useEffect(() => {
    if (picked) nextRef.current?.focus();
  }, [picked]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (done || picked || !(e.target instanceof HTMLElement) || e.target.closest("input, textarea")) return;
      const n = Number(e.key);
      if (n >= 1 && n <= q.options.length) pick(q.options[n - 1]);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (done) {
    return (
      <section className="card mx-auto flex max-w-md flex-col items-center gap-3 p-6 text-center" aria-live="polite">
        <h2 className="text-xl font-bold">Série terminée</h2>
        <p className="text-4xl font-bold tabular-nums">{scorePercent(score, questions.length)} %</p>
        <p className="text-muted">
          {score} bonne{score > 1 ? "s" : ""} réponse{score > 1 ? "s" : ""} sur {questions.length}
        </p>
        <button type="button" className="btn-primary" onClick={onBack}>
          Retour
        </button>
      </section>
    );
  }

  const correct = picked?.id === q.character.id;
  return (
    <section className="mx-auto flex max-w-md flex-col gap-4">
      <div className="flex items-center justify-between text-sm">
        <span className="tabular-nums">
          Question {index + 1} / {questions.length}
        </span>
        <button type="button" className="btn text-sm" onClick={onBack}>
          Arrêter
        </button>
      </div>
      <div className="card flex flex-col items-center gap-2 p-6">
        <p className="text-sm text-muted">{direction === "kana-to-romaji" ? "Comment se lit ce kana ?" : "Quel kana se lit ainsi ?"}</p>
        <p lang={direction === "kana-to-romaji" ? "ja" : undefined} className={direction === "kana-to-romaji" ? "font-jp text-7xl" : "text-5xl font-semibold"}>
          {direction === "kana-to-romaji" ? q.character.char : q.character.romaji[0]}
        </p>
        <SpeakButton text={q.character.char} />
      </div>
      <ul className="grid grid-cols-2 gap-2">
        {q.options.map((c, i) => {
          const state = !picked
            ? ""
            : c.id === q.character.id
              ? "border-success bg-success-soft"
              : c.id === picked.id
                ? "border-error bg-error-soft"
                : "opacity-60";
          return (
            <li key={c.id}>
              <button
                type="button"
                className={`btn w-full justify-center border-2 py-3 ${direction === "romaji-to-kana" ? "font-jp text-3xl" : "text-xl"} ${state}`}
                onClick={() => pick(c)}
                aria-disabled={!!picked}
                lang={direction === "romaji-to-kana" ? "ja" : undefined}
              >
                <span className="sr-only">{i + 1}. </span>
                {label(c)}
              </button>
            </li>
          );
        })}
      </ul>
      <div aria-live="polite" className="min-h-16">
        {picked && (
          <div className={`rounded-lg p-3 ${correct ? "bg-success-soft text-success-ink" : "bg-error-soft text-error-ink"}`}>
            <p className="font-semibold">{correct ? "Correct" : "Incorrect"}</p>
            <p>
              <span lang="ja" className="font-jp">
                {q.character.char}
              </span>{" "}
              se lit « {q.character.romaji.join(" » ou « ")} ».
              {q.character.note ? ` ${q.character.note}` : ""}
            </p>
          </div>
        )}
      </div>
      <button ref={nextRef} type="button" className="btn-primary" disabled={!picked} onClick={next}>
        {index + 1 >= questions.length ? "Voir le résultat" : "Question suivante"}
      </button>
    </section>
  );
}
