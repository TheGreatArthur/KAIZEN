import { HINT_TEXT, type AnswerStatus } from "@/lib/corrections/check";
import { displayPattern } from "@/lib/corrections/patterns";
import type { Exercise } from "@/types/content";
import type { Evaluation } from "./evaluate";
import { JaText } from "@/components/JaText";
import { romajiAllowed } from "./romaji";

export const STATUS_LABEL: Record<AnswerStatus, string> = {
  correct: "Correct",
  incorrect: "Incorrect",
  unrecognized: "Réponse non reconnue",
};

const STATUS_STYLE: Record<AnswerStatus, string> = {
  correct: "bg-success-soft text-success",
  incorrect: "bg-error-soft text-error",
  unrecognized: "bg-warning-soft text-warning",
};

/** Verdict mark drawn stroke by stroke: check, cross or question. */
function VerdictMark({ status }: { status: AnswerStatus }) {
  const paths =
    status === "correct"
      ? ["M7 12.5l3.2 3.2L17 9"]
      : status === "incorrect"
        ? ["M8.5 8.5l7 7", "M15.5 8.5l-7 7"]
        : ["M9.5 9.5a2.5 2.5 0 1 1 3.4 2.3c-.6.3-.9.8-.9 1.4v.6", "M12 16.8v.2"];
  return (
    <span aria-hidden className={`animate-pop grid size-9 shrink-0 place-items-center rounded-full ${STATUS_STYLE[status]}`}>
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        {paths.map((d, i) => (
          <path
            key={d}
            d={d}
            pathLength={1}
            className="draw"
            style={{ "--len": 1, "--dur": "420ms", "--delay": `${120 + i * 160}ms` } as React.CSSProperties}
          />
        ))}
      </svg>
    </span>
  );
}

/** Correction panel: verdict, expected answer, accepted variants, explanation, rule and hints. */
export function Correction({
  exercise,
  evaluation,
  given,
  showRomaji = true,
}: {
  exercise: Exercise;
  evaluation: Evaluation;
  given?: string;
  showRomaji?: boolean;
}) {
  const r = showRomaji && romajiAllowed(exercise);
  const variants = exercise.type === "text" || exercise.type === "choice" ? exercise.correction.acceptedAnswers.map(displayPattern) : [];
  const status = evaluation.status;
  return (
    <div className="animate-pop rounded-2xl bg-card-muted p-4" role="status">
      <div className="mb-2 flex items-center gap-3">
        <VerdictMark status={status} />
        <p className="text-lg font-semibold">{STATUS_LABEL[status]}</p>
      </div>
      {status === "unrecognized" && <p className="text-sm text-muted">Réponse non prévue, pas forcément fausse. Comparez avec la correction.</p>}
      {given !== undefined && given !== "" && status !== "correct" && (
        <p className="mt-1 text-sm">
          Votre réponse : <span className="font-jp">{given}</span>
        </p>
      )}
      {exercise.type !== "dialogue" && exercise.type !== "fill" && exercise.type !== "match" && exercise.type !== "handwriting" && (
        <p className="mt-1">
          Réponse attendue :{" "}
          <strong lang="ja" className="font-jp">
            <JaText text={evaluation.expected} romaji={r} />
          </strong>
        </p>
      )}
      {evaluation.parts.length > 0 && (
        <ul className="mt-2 flex flex-col gap-1 text-sm">
          {evaluation.parts.map((p) => (
            <li key={p.label}>
              <span aria-hidden>{p.status === "correct" ? "✓" : p.status === "incorrect" ? "✗" : "?"}</span> {p.label} :{" "}
              <strong lang="ja" className="font-jp">
                <JaText text={p.expected} romaji={r} />
              </strong>
              {p.status !== "correct" && p.given && <span className="text-muted"> (vous : {p.given})</span>}
            </li>
          ))}
        </ul>
      )}
      {variants.length > 1 && (
        <details className="mt-1 text-sm">
          <summary className="cursor-pointer">Variantes acceptées</summary>
          <ul className="ml-4 list-disc font-jp">
            {variants.map((v) => (
              <li key={v}>{v}</li>
            ))}
          </ul>
          <p className="text-xs text-muted">(…) facultatif · [a|b] au choix</p>
        </details>
      )}
      <p className="mt-2 text-sm">
        <JaText text={exercise.correction.explanation} romaji={r} />
      </p>
      {exercise.correction.rule && (
        <p className="mt-1 text-sm">
          <span className="font-semibold">Règle : </span>
          <JaText text={exercise.correction.rule} romaji={r} />
        </p>
      )}
      {evaluation.hints.map((h) => (
        <p key={h} className="mt-1 text-sm">
          <span className="font-semibold">Indice : </span>
          {HINT_TEXT[h]}
        </p>
      ))}
    </div>
  );
}
