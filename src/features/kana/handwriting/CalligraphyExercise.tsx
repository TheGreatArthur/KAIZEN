"use client";

import { useEffect, useRef, useState } from "react";
import type { Character, KanaScript } from "@/types/kana";
import { charactersOf, groupsOf } from "@/content/kana";
import { recordKanaSession, recordKanaWriting, setPreferences } from "@/features/progress/progress";
import { updateProgress, useProgress } from "@/stores/progressStore";
import { useKanaSelection } from "../useKanaSelection";
import { type GlyphStroke, loadGlyph } from "@/features/kana/handwriting/glyph";
import { charactersForRows, shuffle } from "@/features/kana/reading/quiz";
import { matchStrokes, type MatchResult, type StrokeStatus, type Tolerance } from "@/features/kana/handwriting/strokeMatcher";
import { DrawingCanvas, type DrawnStroke } from "./DrawingCanvas";
import { GlyphPaths } from "./GlyphPaths";
import { KanaSelector } from "@/features/kana/reading/KanaSelector";
import { StrokeAnimator } from "./StrokeAnimator";

const STATUS_COLOR: Record<StrokeStatus, string> = {
  correct: "var(--sheet-correct)",
  reversed: "var(--sheet-warn)",
  misordered: "var(--sheet-warn)",
  wrong: "var(--sheet-wrong)",
  extra: "var(--sheet-wrong)",
};

const STATUS_LABEL: Record<StrokeStatus, string> = {
  correct: "correct",
  reversed: "sens inversé",
  misordered: "ordre des traits",
  wrong: "hors forme",
  extra: "trait en trop",
};

const TOLERANCE_LABEL: Record<Tolerance, string> = { easy: "Facile", normal: "Normal", strict: "Strict" };

type Phase = { name: "select" } | { name: "practice"; queue: Character[] } | { name: "summary"; results: MatchResult[] };

function ToleranceSelect({ value, onChange }: { value: Tolerance; onChange: (t: Tolerance) => void }) {
  return (
    <fieldset className="flex items-center gap-2 text-sm">
      <legend className="sr-only">Tolérance</legend>
      <span className="text-muted" aria-hidden>
        Tolérance
      </span>
      <div className="flex rounded-lg border border-line p-0.5">
        {(Object.keys(TOLERANCE_LABEL) as Tolerance[]).map((t) => (
          <label
            key={t}
            className={`cursor-pointer rounded-md px-2.5 py-1 transition-colors has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-accent ${
              value === t ? "bg-accent-fill text-on-accent" : "hover:bg-card-muted"
            }`}
          >
            <input type="radio" name="tolerance" className="sr-only" checked={value === t} onChange={() => onChange(t)} />
            {TOLERANCE_LABEL[t]}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Practice({
  queue,
  tolerance,
  setTolerance,
  onAttempt,
  onDone,
  onBack,
}: {
  queue: Character[];
  tolerance: Tolerance;
  setTolerance: (t: Tolerance) => void;
  onAttempt: (c: Character, r: MatchResult) => void;
  onDone: (results: MatchResult[]) => void;
  onBack: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [glyph, setGlyph] = useState<{ id: string; strokes: GlyphStroke[] } | null>(null);
  const [strokes, setStrokes] = useState<DrawnStroke[]>([]);
  const [result, setResult] = useState<MatchResult | null>(null);
  const [mode, setMode] = useState<"guided" | "free">("guided");
  const guided = mode === "guided";
  const showModel = guided;
  const results = useRef<MatchResult[]>([]);
  const character = queue[index];

  useEffect(() => {
    let cancelled = false;
    loadGlyph(character.svgPath).then((s) => !cancelled && setGlyph({ id: character.id, strokes: s }));
    return () => {
      cancelled = true;
    };
  }, [character]);

  const expected = glyph?.id === character.id ? glyph.strokes : [];
  const nextStroke = !result && guided ? expected[strokes.length] : undefined;

  const validate = () => {
    const r = matchStrokes(
      strokes.map((s) => s.points),
      expected.map((s) => s.points),
      tolerance,
    );
    setResult(r);
    results.current.push(r);
    onAttempt(character, r);
  };

  const next = () => {
    if (index + 1 >= queue.length) return onDone(results.current);
    setIndex(index + 1);
    setStrokes([]);
    setResult(null);
  };

  const btn = "btn  text-sm font-medium";

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-2xl bg-card p-4 border border-line">
        <p className="text-sm font-semibold tabular-nums">
          {index + 1} / {queue.length}
        </p>
        <fieldset className="flex items-center gap-2 text-sm">
          <legend className="sr-only">Mode</legend>
          <span className="text-muted" aria-hidden>
            Mode
          </span>
          <div className="flex rounded-lg border border-line p-0.5">
            {(["guided", "free"] as const).map((m) => (
              <label
                key={m}
                className={`flex min-h-9 cursor-pointer items-center rounded-md px-2.5 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-accent ${
                  mode === m ? "bg-accent-fill text-on-accent" : "hover:bg-card-muted"
                }`}
              >
                <input type="radio" name="writing-mode" className="sr-only" checked={mode === m} onChange={() => setMode(m)} />
                {m === "guided" ? "Guidé" : "Libre"}
              </label>
            ))}
          </div>
        </fieldset>
        <ToleranceSelect value={tolerance} onChange={setTolerance} />
        <button type="button" onClick={onBack} className="ml-auto btn  text-sm">
          Retour à la sélection
        </button>
      </div>

      <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] md:items-start">
        <div className="flex flex-col items-center gap-2 rounded-2xl bg-card p-5 border border-line">
          <p lang="ja" className="font-jp text-6xl">
            {character.char}
          </p>
          <p className="text-lg font-semibold">{character.romaji[0]}</p>
          <p className="text-sm text-muted">
            {character.strokeCount} trait{character.strokeCount > 1 ? "s" : ""}
          </p>
          <StrokeAnimator strokes={expected} label={`Ordre des traits de ${character.char}`} />
        </div>

        <div className="flex w-full flex-col items-center gap-4 md:w-[320px]">
          <DrawingCanvas
            strokes={strokes}
            onStrokeEnd={(s) => setStrokes((prev) => [...prev, s])}
            disabled={!!result}
            colors={result?.strokes.map((s) => STATUS_COLOR[s.status])}
            label={`Case d'écriture pour ${character.char}`}
            underlay={
              (showModel || result) && (
                <g style={{ stroke: "var(--sheet-model)" }}>
                  <GlyphPaths strokes={expected} width={5} />
                </g>
              )
            }
            overlay={
              nextStroke && (
                <>
                  <defs>
                    <marker id="guide-arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
                      <path d="M0,0 L10,5 L0,10 z" style={{ fill: "var(--sheet-wrong)" }} />
                    </marker>
                  </defs>
                  <g strokeDasharray="3 3" opacity={0.75} style={{ stroke: "var(--sheet-wrong)" }}>
                    <GlyphPaths strokes={[nextStroke]} width={1.6} pathProps={() => ({ markerEnd: "url(#guide-arrow)" })} />
                  </g>
                  <circle cx={nextStroke.points[0].x} cy={nextStroke.points[0].y} r={2.4} style={{ fill: "var(--sheet-wrong)" }} />
                </>
              )
            }
          />
          <div className="flex flex-wrap justify-center gap-2">
            <button type="button" className={btn} disabled={!strokes.length || !!result} onClick={() => setStrokes((s) => s.slice(0, -1))}>
              Annuler le dernier trait
            </button>
            <button type="button" className={btn} disabled={!strokes.length || !!result} onClick={() => setStrokes([])}>
              Effacer
            </button>
            <button
              type="button"
              className="btn-primary  text-sm font-semibold"
              disabled={!strokes.length || !!result || expected.length === 0}
              onClick={validate}
            >
              Valider
            </button>
            <button type="button" className={btn} onClick={next}>
              Suivant
            </button>
          </div>
        </div>

        <div aria-live="polite" className="rounded-2xl bg-card p-5 border border-line">
          {result ? (
            <>
              <p className={`text-4xl font-bold tabular-nums ${result.passed ? "text-success-ink" : "text-accent-ink"}`}>
                {result.score}
                <span className="text-lg text-muted">/100</span>
              </p>
              <p className="mt-1 text-sm text-muted">
                {result.drawnCount} trait{result.drawnCount > 1 ? "s" : ""} dessiné{result.drawnCount > 1 ? "s" : ""} sur {result.expectedCount} attendu
                {result.expectedCount > 1 ? "s" : ""}
              </p>
              <ul className="mt-4 flex flex-col gap-1.5 text-sm">
                {result.strokes.map((s) => (
                  <li key={s.index} className="flex items-center gap-2">
                    <span aria-hidden className="h-3 w-3 rounded-full" style={{ background: STATUS_COLOR[s.status] }} />
                    Trait {s.index + 1} : {STATUS_LABEL[s.status]}
                  </li>
                ))}
                {result.drawnCount < result.expectedCount && (
                  <li className="text-error-ink">
                    {result.expectedCount - result.drawnCount} trait(s) manquant(s)
                  </li>
                )}
              </ul>
            </>
          ) : (
            <p className="text-sm text-muted">
              {guided
                ? "Mode guidé : le modèle est affiché en gris et une flèche indique le trait suivant."
                : "Mode libre : tracez le caractère de mémoire, le modèle apparaît après validation."}{" "}
              Tracez trait par trait, en respectant l&apos;ordre et le sens, puis cliquez sur «&nbsp;Valider&nbsp;».
            </p>
          )}
          <p className="mt-4 border-t border-line pt-3 text-xs text-muted">
            La note compare approximativement votre tracé au modèle KanjiVG (position, forme, sens et ordre des traits). Elle ne
            remplace pas l&apos;œil d&apos;un enseignant : un tracé bien noté peut rester maladroit, et inversement.
          </p>
        </div>
      </div>
    </div>
  );
}

export function CalligraphyExercise({ script }: { script: KanaScript }) {
  const characters = charactersOf(script);
  const groups = groupsOf(script);
  const { selected, setSelected } = useKanaSelection(script, "writing");
  const progress = useProgress();
  const tolerance: Tolerance = progress?.preferences.handwritingTolerance ?? "normal";
  const setTolerance = (t: Tolerance) => updateProgress((p, now) => setPreferences(p, { handwritingTolerance: t }, now));
  const [phase, setPhase] = useState<Phase>({ name: "select" });
  const session = useRef({ startedAt: "", correct: 0, total: 0 });

  const start = () => {
    if (!selected) return;
    const queue = shuffle(charactersForRows(characters, selected));
    session.current = { startedAt: new Date().toISOString(), correct: 0, total: 0 };
    setPhase({ name: "practice", queue });
  };

  const onAttempt = (c: Character, r: MatchResult) => {
    session.current.total++;
    if (r.passed) session.current.correct++;
    updateProgress((p, now) => recordKanaWriting(p, c.id, r.passed, r.score, now));
  };

  const onDone = (results: MatchResult[]) => {
    const { startedAt, correct, total } = session.current;
    if (total > 0) updateProgress((p, now) => recordKanaSession(p, { script, exercise: "writing", startedAt, correct, total }, now));
    setPhase({ name: "summary", results });
  };

  if (!selected) return <p className="text-muted">Chargement…</p>;

  if (phase.name === "practice") {
    return (
      <Practice
        queue={phase.queue}
        tolerance={tolerance}
        setTolerance={setTolerance}
        onAttempt={onAttempt}
        onDone={onDone}
        onBack={() => setPhase({ name: "select" })}
      />
    );
  }

  if (phase.name === "summary") {
    const { results } = phase;
    const avg = results.length ? Math.round(results.reduce((s, r) => s + r.score, 0) / results.length) : 0;
    const passed = results.filter((r) => r.passed).length;
    return (
      <section className="card mx-auto flex max-w-xl flex-col items-center gap-4 p-8 text-center">
        <h2 className="text-2xl font-bold">Série terminée</h2>
        <p className="text-5xl font-bold tabular-nums text-accent-ink">
          {avg}
          <span className="text-xl text-muted">/100</span>
        </p>
        <p className="text-muted">
          Score moyen (approximatif) sur {results.length} caractère{results.length > 1 ? "s" : ""} validé{results.length > 1 ? "s" : ""},{" "}
          {passed} réussi{passed > 1 ? "s" : ""}
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <button type="button" onClick={start} className="btn-primary font-semibold">
            Nouvelle série
          </button>
          <button type="button" onClick={() => setPhase({ name: "select" })} className="btn font-semibold">
            Changer la sélection
          </button>
        </div>
      </section>
    );
  }

  return <KanaSelector groups={groups} selected={selected} onChange={setSelected} startLabel="Commencer" onStart={start} />;
}
