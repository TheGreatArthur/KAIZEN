"use client";

import { type FormEvent, useRef, useState } from "react";
import { SpeakButton } from "@/components/SpeakButton";
import type { KanaWord } from "@/content/kana/words";
import { checkText } from "@/lib/corrections/check";
import { kanaToRomaji } from "@/lib/japanese/kana";
import { shuffle } from "./quiz";

const MAX_WORDS = 10;

/** Reading of whole words made only of studied kana: the learner types the reading in romaji (or kana). */
export function WordReading({ words, onFinish, onBack }: { words: KanaWord[]; onFinish: (correct: number, total: number) => void; onBack: () => void }) {
  const [list] = useState(() => shuffle(words).slice(0, MAX_WORDS));
  const [index, setIndex] = useState(0);
  const [value, setValue] = useState("");
  const [result, setResult] = useState<{ correct: boolean; hints: string[] } | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const w = list[index];

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (result) return next();
    if (!value.trim()) return;
    const r = checkText(value, [w.word], "japanese", { acceptDigits: false });
    const correct = r.status === "correct";
    if (correct) setScore((s) => s + 1);
    setResult({ correct, hints: r.hints });
  };

  const next = () => {
    if (index + 1 >= list.length) {
      setDone(true);
      onFinish(score, list.length);
      return;
    }
    setIndex(index + 1);
    setValue("");
    setResult(null);
    requestAnimationFrame(() => input.current?.focus());
  };

  if (done) {
    return (
      <section className="card mx-auto flex max-w-md flex-col items-center gap-3 p-6 text-center" aria-live="polite">
        <h2 className="text-xl font-bold">Lecture de mots terminée</h2>
        <p className="text-4xl font-bold tabular-nums">
          {score} / {list.length}
        </p>
        <button type="button" className="btn-primary" onClick={onBack}>
          Retour
        </button>
      </section>
    );
  }

  return (
    <form onSubmit={submit} className="mx-auto flex max-w-md flex-col gap-4">
      <div className="flex items-center justify-between text-sm">
        <span className="tabular-nums">
          Mot {index + 1} / {list.length}
        </span>
        <button type="button" className="btn text-sm" onClick={onBack}>
          Arrêter
        </button>
      </div>
      <div className="card flex flex-col items-center gap-2 p-6">
        <p lang="ja" className="font-jp text-5xl">
          {w.word}
        </p>
        <SpeakButton text={w.word} />
      </div>
      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium">Lecture en romaji</span>
        <input
          ref={input}
          className="field"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          readOnly={!!result}
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          autoFocus
        />
      </label>
      <div aria-live="polite">
        {result && (
          <div className={`rounded-lg p-3 ${result.correct ? "bg-success-soft text-success-ink" : "bg-error-soft text-error-ink"}`}>
            <p className="font-semibold">{result.correct ? "Correct" : "Incorrect"}</p>
            <p>
              <span lang="ja" className="font-jp">
                {w.word}
              </span>{" "}
              se lit « {kanaToRomaji(w.word)} » : {w.french}.
            </p>
          </div>
        )}
      </div>
      <button type="submit" className="btn-primary" disabled={!result && !value.trim()}>
        {result ? (index + 1 >= list.length ? "Voir le résultat" : "Mot suivant") : "Valider"}
      </button>
    </form>
  );
}
