import { HINT_TEXT, type AnswerStatus } from "@/lib/corrections/check";
import { displayPattern } from "@/lib/corrections/patterns";
import type { Exercise } from "@/types/content";
import type { Evaluation } from "./evaluate";

export const STATUS_LABEL: Record<AnswerStatus, string> = {
  correct: "Correct",
  incorrect: "Incorrect",
  unrecognized: "Réponse non reconnue",
};

const STATUS_STYLE: Record<AnswerStatus, string> = {
  correct: "border-success bg-success-soft",
  incorrect: "border-error bg-error-soft",
  unrecognized: "border-warning bg-warning-soft",
};

/** Correction panel: verdict, expected answer, accepted variants, explanation, rule and hints. */
export function Correction({ exercise, evaluation, given }: { exercise: Exercise; evaluation: Evaluation; given?: string }) {
  const variants = exercise.type === "text" || exercise.type === "choice" ? exercise.correction.acceptedAnswers.map(displayPattern) : [];
  const status = evaluation.status;
  return (
    <div className={`rounded-lg border-l-4 p-3 ${STATUS_STYLE[status]}`} role="status">
      <p className="font-semibold">{STATUS_LABEL[status]}</p>
      {status === "unrecognized" && (
        <p className="text-sm">
          Votre réponse ne figure pas parmi les réponses prévues : elle n&apos;est pas forcément fausse. Comparez-la avec la correction.
        </p>
      )}
      {given !== undefined && given !== "" && status !== "correct" && (
        <p className="mt-1 text-sm">
          Votre réponse : <span className="font-jp">{given}</span>
        </p>
      )}
      {exercise.type !== "dialogue" && exercise.type !== "fill" && exercise.type !== "match" && exercise.type !== "handwriting" && (
        <p className="mt-1">
          Réponse attendue :{" "}
          <strong lang="ja" className="font-jp">
            {evaluation.expected}
          </strong>
        </p>
      )}
      {evaluation.parts.length > 0 && (
        <ul className="mt-2 flex flex-col gap-1 text-sm">
          {evaluation.parts.map((p) => (
            <li key={p.label}>
              <span aria-hidden>{p.status === "correct" ? "✓" : p.status === "incorrect" ? "✗" : "?"}</span> {p.label} :{" "}
              <strong lang="ja" className="font-jp">
                {p.expected}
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
          <p className="text-xs text-muted">Entre parenthèses : partie facultative ; [a|b] : l&apos;une ou l&apos;autre ; … : réponse libre.</p>
        </details>
      )}
      <p className="mt-2 text-sm">{exercise.correction.explanation}</p>
      {exercise.correction.rule && (
        <p className="mt-1 text-sm">
          <span className="font-semibold">Règle : </span>
          {exercise.correction.rule}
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
