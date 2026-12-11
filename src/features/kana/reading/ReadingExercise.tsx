"use client";

import { useMemo, useRef, useState } from "react";
import { AudioNotice } from "@/components/SpeakButton";
import { allVocabulary } from "@/content";
import { charactersOf, groupsOf } from "@/content/kana";
import { recordKanaReading, recordKanaSession } from "@/features/progress/progress";
import { updateProgress } from "@/stores/progressStore";
import type { Character, KanaScript } from "@/types/kana";
import { useKanaSelection } from "../useKanaSelection";
import { ChoiceQuiz } from "./ChoiceQuiz";
import type { ChoiceDirection } from "./choices";
import { KanaSelector } from "./KanaSelector";
import { charactersForRows, shuffle } from "./quiz";
import { QuizGrid, type QuizOutcome } from "./QuizGrid";
import { ResultsPanel } from "./ResultsPanel";
import { readingWords, wordsForCharacters } from "./words";
import { WordReading } from "./WordReading";

type Mode = "grid" | ChoiceDirection | "words";

const MODES: { id: Mode; label: string; help: string }[] = [
  { id: "kana-to-romaji", label: "QCM kana → romaji", help: "Choisir la lecture d'un kana parmi quatre." },
  { id: "romaji-to-kana", label: "QCM romaji → kana", help: "Retrouver le kana correspondant à une lecture." },
  { id: "grid", label: "Grille à saisir", help: "Taper la lecture de tous les kana sélectionnés." },
  { id: "words", label: "Mots", help: "Lire des mots composés uniquement des kana sélectionnés." },
];

type Phase =
  { name: "select" } | { name: "run"; mode: Mode; characters: Character[]; run: number } | { name: "results"; outcome: QuizOutcome; characters: Character[] };

export function ReadingExercise({ script }: { script: KanaScript }) {
  const characters = charactersOf(script).filter((c) => c.quizzable);
  const groups = groupsOf(script).filter((g) => g.id !== "small");
  const { selected, setSelected } = useKanaSelection(script, "reading");
  const [mode, setMode] = useState<Mode>("kana-to-romaji");
  const [phase, setPhase] = useState<Phase>({ name: "select" });
  const session = useRef({ startedAt: "", correct: 0, total: 0 });
  const runs = useRef(0);
  const words = useMemo(() => readingWords(script, allVocabulary()), [script]);

  const chosen = selected ? charactersForRows(characters, selected) : [];
  const available = wordsForCharacters(words, chosen);

  const start = (chars: Character[], m: Mode = mode) => {
    session.current = { startedAt: new Date().toISOString(), correct: 0, total: 0 };
    setPhase({ name: "run", mode: m, characters: m === "grid" ? shuffle(chars) : chars, run: ++runs.current });
    window.scrollTo({ top: 0 });
  };

  const onAnswer = (character: Character, correct: boolean) => {
    session.current.total++;
    if (correct) session.current.correct++;
    updateProgress((p, now) => recordKanaReading(p, character.id, correct, now));
  };

  const saveSession = (correct = session.current.correct, total = session.current.total) => {
    if (total === 0) return;
    updateProgress((p, now) => recordKanaSession(p, { script, exercise: "reading", startedAt: session.current.startedAt, correct, total }, now));
  };

  if (!selected) return <p className="text-muted">Chargement…</p>;

  if (phase.name === "run") {
    const back = () => setPhase({ name: "select" });
    if (phase.mode === "grid")
      return (
        <QuizGrid
          key={phase.run}
          characters={phase.characters}
          onAnswer={onAnswer}
          onFinish={(outcome) => {
            saveSession();
            setPhase({ name: "results", outcome, characters: phase.characters });
          }}
          onRestart={() => start(phase.characters)}
          onBack={back}
        />
      );
    if (phase.mode === "words") return <WordReading key={phase.run} words={available} onFinish={(c, t) => saveSession(c, t)} onBack={back} />;
    return (
      <ChoiceQuiz
        key={phase.run}
        selection={phase.characters}
        pool={characters}
        direction={phase.mode}
        onAnswer={onAnswer}
        onFinish={() => saveSession()}
        onBack={back}
      />
    );
  }

  if (phase.name === "results") {
    return (
      <ResultsPanel
        cards={phase.outcome.cards}
        durationMs={phase.outcome.durationMs}
        onRetryMistakes={() =>
          start(
            phase.outcome.cards.filter((c) => c.status === "wrong").map((c) => c.character),
            "grid",
          )
        }
        onNewQuiz={() => start(chosen, "grid")}
        onChangeSelection={() => setPhase({ name: "select" })}
      />
    );
  }

  const wordsDisabled = mode === "words" && available.length === 0;
  return (
    <div className="flex flex-col gap-6">
      <fieldset className="card p-4">
        <legend className="px-1 text-sm font-semibold">Type d&apos;exercice</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {MODES.map((m) => (
            <label
              key={m.id}
              className={`flex min-h-11 cursor-pointer gap-2 rounded-lg border p-2 ${mode === m.id ? "border-accent bg-accent-soft" : "border-line"}`}
            >
              <input type="radio" name="reading-mode" checked={mode === m.id} onChange={() => setMode(m.id)} className="mt-1" />
              <span>
                <span className="font-medium">{m.label}</span>
                <span className="block text-sm text-muted">{m.help}</span>
              </span>
            </label>
          ))}
        </div>
        {mode === "words" && (
          <p className="mt-3 text-sm" aria-live="polite">
            {available.length === 0
              ? "Aucun mot n'est composé uniquement des kana sélectionnés : ajoutez des colonnes."
              : `${available.length} mot${available.length > 1 ? "s" : ""} disponible${available.length > 1 ? "s" : ""} avec cette sélection (les signes っ, ッ et ー sont toujours admis).`}
          </p>
        )}
        <div className="mt-3">
          <AudioNotice />
        </div>
      </fieldset>
      <KanaSelector
        groups={groups}
        selected={selected}
        onChange={setSelected}
        startLabel={wordsDisabled ? "Aucun mot disponible" : "Commencer"}
        onStart={() => !wordsDisabled && start(chosen)}
      />
    </div>
  );
}
