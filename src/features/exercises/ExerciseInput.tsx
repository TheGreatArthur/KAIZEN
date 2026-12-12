"use client";

import { Fragment } from "react";
import { SpeakButton } from "@/components/SpeakButton";
import { seededRandom } from "@/features/exams/exam";
import type { Tolerance } from "@/features/kana/handwriting/strokeMatcher";
import type { Exercise } from "@/types/content";
import type { AnswerValue } from "./evaluate";
import { HandwritingInput } from "./HandwritingInput";
import { JaText } from "@/components/JaText";
import { romajiAllowed } from "./romaji";
import { Illustration } from "@/features/illustrations/Scene";

function hash(text: string): number {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ ch.codePointAt(0)!, 16777619);
  return h >>> 0;
}

/** Shuffle seeded by the exercise id: stable between server and client renders. */
function stableShuffle<T>(items: T[], seed: string): T[] {
  const random = seededRandom(hash(seed));
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const inputProps = {
  autoComplete: "off",
  autoCapitalize: "none",
  autoCorrect: "off",
  spellCheck: false,
} as const;

function placeholderFor(e: Exercise): string {
  if (e.type === "text") {
    if (e.placeholder) return e.placeholder;
    if (e.answerKind === "french" || e.answerKind === "free") return "Réponse en français";
    return "En kana ou en romaji";
  }
  return "";
}

export function ExercisePrompt({ exercise, showRomaji }: { exercise: Exercise; showRomaji: boolean }) {
  return (
    <div className="flex flex-col gap-3">
      <p className="font-medium">
        <JaText text={exercise.instruction} romaji={showRomaji && romajiAllowed(exercise)} />
      </p>
      {exercise.illustration && <Illustration illustration={exercise.illustration} compact />}
      {exercise.prompt && (
        <div className="flex flex-wrap items-center gap-3">
          <p lang="ja" className="font-jp text-2xl">
            <JaText text={exercise.prompt} romaji={showRomaji && !exercise.promptRomaji && romajiAllowed(exercise)} />
          </p>
          {(exercise.audio || /[぀-ヿ]/u.test(exercise.prompt)) && <SpeakButton text={exercise.audio ?? exercise.prompt} />}
        </div>
      )}
      {showRomaji && exercise.promptRomaji && <p className="text-sm text-muted">{exercise.promptRomaji}</p>}
      {exercise.glossary.length > 0 && (
        <dl className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
          {exercise.glossary.map((g) => (
            <div key={g.japanese} className="flex gap-1">
              <dt lang="ja" className="font-jp">
                <JaText text={g.japanese} romaji={showRomaji && romajiAllowed(exercise)} />
              </dt>
              <dd>: {g.french}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

interface Props {
  exercise: Exercise;
  value: AnswerValue;
  onChange: (v: AnswerValue) => void;
  disabled: boolean;
  tolerance: Tolerance;
  /** Submit on Enter in single-line inputs. */
  onSubmit?: () => void;
  /** Learner preference: romaji under the Japanese words. */
  showRomaji?: boolean;
}

export function ExerciseInput({ exercise: e, value, onChange, disabled, tolerance, onSubmit, showRomaji = true }: Props) {
  const r = showRomaji && romajiAllowed(e);
  const enter = (ev: React.KeyboardEvent) => {
    if (ev.key === "Enter" && !ev.nativeEvent.isComposing && onSubmit) {
      ev.preventDefault();
      onSubmit();
    }
  };

  if (e.type === "choice" && value.type === "choice") {
    return (
      <fieldset disabled={disabled} className="grid gap-2 sm:grid-cols-2">
        <legend className="sr-only">Choix</legend>
        {e.choices.map((c) => (
          <label
            key={c}
            className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border p-2 ${value.value === c ? "border-accent bg-accent-soft" : "border-line"}`}
          >
            <input type="radio" name={`choice-${e.id}`} aria-label={c} checked={value.value === c} onChange={() => onChange({ type: "choice", value: c })} />
            <span lang={/[぀-ヿ]/u.test(c) ? "ja" : undefined} className={/[぀-ヿ]/u.test(c) ? "font-jp" : undefined}>
              <JaText text={c} romaji={r} />
            </span>
          </label>
        ))}
      </fieldset>
    );
  }

  if (e.type === "text" && value.type === "text") {
    return (
      <label className="flex flex-col gap-1">
        <span className="sr-only">Votre réponse</span>
        <input
          className="field"
          lang={e.answerKind === "japanese" ? "ja" : undefined}
          value={value.value}
          onChange={(ev) => onChange({ type: "text", value: ev.target.value })}
          onKeyDown={enter}
          readOnly={disabled}
          placeholder={placeholderFor(e)}
          {...inputProps}
        />
      </label>
    );
  }

  if (e.type === "fill" && value.type === "fill") {
    const pieces = e.template.split(/\{\{(\d+)\}\}/);
    const set = (i: number, v: string) => onChange({ type: "fill", values: value.values.map((x, k) => (k === i ? v : x)) });
    return (
      <p lang="ja" className="font-jp text-lg leading-[3]">
        {pieces.map((piece, k) => {
          if (k % 2 === 0)
            return (
              <Fragment key={k}>
                <JaText text={piece} romaji={r} />
              </Fragment>
            );
          const i = Number(piece);
          const blank = e.blanks[i];
          return blank.choices ? (
            <select
              key={k}
              aria-label={`Trou ${i + 1}`}
              className="field mx-1 inline-block w-auto min-w-20 py-1"
              value={value.values[i]}
              disabled={disabled}
              onChange={(ev) => set(i, ev.target.value)}
            >
              <option value="">…</option>
              {blank.choices.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          ) : (
            <input
              key={k}
              aria-label={`Trou ${i + 1}`}
              className="field mx-1 inline-block w-32 py-1"
              value={value.values[i]}
              readOnly={disabled}
              onChange={(ev) => set(i, ev.target.value)}
              onKeyDown={enter}
              {...inputProps}
            />
          );
        })}
      </p>
    );
  }

  if (e.type === "order" && value.type === "order") {
    const bank = stableShuffle(
      e.tokens.map((t, i) => ({ t, i })),
      e.id,
    );
    // Tokens can repeat: track used positions of the bank, not values.
    const used = new Set<number>();
    for (const t of value.tokens) {
      const free = bank.find((b) => b.t === t && !used.has(b.i));
      if (free) used.add(free.i);
    }
    return (
      <div className="flex flex-col gap-3">
        <div aria-label="Votre phrase" className="flex min-h-14 flex-wrap items-center gap-2 rounded-lg border border-dashed border-line p-2" role="list">
          {value.tokens.length === 0 && <span className="text-sm text-muted">Touchez les mots dans l&apos;ordre.</span>}
          {value.tokens.map((t, k) => (
            <button
              key={`${t}-${k}`}
              role="listitem"
              type="button"
              lang="ja"
              disabled={disabled}
              className="btn font-jp"
              aria-label={`Retirer ${t}`}
              onClick={() => onChange({ type: "order", tokens: value.tokens.filter((_, j) => j !== k) })}
            >
              <JaText text={t} romaji={r} />
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {bank.map((b) => (
            <button
              key={b.i}
              type="button"
              lang="ja"
              className="btn font-jp"
              disabled={disabled || used.has(b.i)}
              onClick={() => onChange({ type: "order", tokens: [...value.tokens, b.t] })}
            >
              <JaText text={b.t} romaji={r} />
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (e.type === "match" && value.type === "match") {
    const rights = stableShuffle(
      e.pairs.map((p) => p.right),
      e.id,
    );
    return (
      <ul className="flex flex-col gap-2">
        {e.pairs.map((p) => (
          <li key={p.left} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] items-center gap-2">
            <span lang="ja" className="font-jp text-lg">
              <JaText text={p.left} romaji={r} />
            </span>
            <select
              aria-label={`Associer ${p.left}`}
              className="field"
              value={value.pairs[p.left] ?? ""}
              disabled={disabled}
              onChange={(ev) => {
                const pairs = { ...value.pairs };
                if (ev.target.value) pairs[p.left] = ev.target.value;
                else delete pairs[p.left];
                onChange({ type: "match", pairs });
              }}
            >
              <option value="">Choisir…</option>
              {rights.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </li>
        ))}
      </ul>
    );
  }

  if (e.type === "dialogue" && value.type === "dialogue") {
    return (
      <ol className="flex flex-col gap-3">
        {e.lines.map((l, i) => (
          <li key={i} className="flex flex-col gap-1">
            <span className="text-sm font-semibold">
              <JaText text={l.speaker} romaji={r} />
            </span>
            {"accepted" in l ? (
              <label className="flex flex-col gap-1">
                <span className="text-sm text-muted">
                  <JaText text={l.cue} romaji={r} />
                </span>
                <input
                  className="field"
                  lang="ja"
                  value={value.values[i]}
                  readOnly={disabled}
                  onChange={(ev) => onChange({ type: "dialogue", values: value.values.map((x, k) => (k === i ? ev.target.value : x)) })}
                  placeholder="En kana ou en romaji"
                  {...inputProps}
                />
              </label>
            ) : (
              <span lang="ja" className="font-jp">
                <JaText text={l.japanese} romaji={r} />
              </span>
            )}
          </li>
        ))}
      </ol>
    );
  }

  if (e.type === "handwriting" && value.type === "handwriting") {
    return (
      <HandwritingInput
        characterId={e.characterId}
        tolerance={tolerance}
        disabled={disabled}
        revealModel={disabled}
        onScore={(score, passed) => onChange({ type: "handwriting", score, passed })}
      />
    );
  }

  return null;
}
