"use client";

import Link from "next/link";
import { getConcept, LESSONS, exercisesOf } from "@/content";
import { HIRAGANA, KATAKANA } from "@/content/kana";
import { bestExamScore, isKanaMastered, isKanaStudied, lessonState, recurringErrors } from "@/features/progress/progress";
import { ProgressBar } from "@/components/ProgressBar";
import { formatRelative } from "@/lib/format";
import { useProgress } from "@/stores/progressStore";

const STATE_LABEL = { new: "non commencée", viewed: "consultée", completed: "terminée" } as const;

export function ProgressOverview() {
  const p = useProgress();
  if (!p) return <p className="text-muted">Chargement…</p>;
  const lessons = LESSONS.filter((l) => l.status === "available");
  const errors = recurringErrors(p, 10);

  return (
    <div className="flex flex-col gap-6">
      <p className="text-sm text-muted">
        La progression est enregistrée dans ce navigateur uniquement (aucun compte, aucune synchronisation entre appareils). Utilisez l&apos;export des
        paramètres pour la sauvegarder ou la transférer.
      </p>
      {p.lastActivity && (
        <p>
          Dernière activité :{" "}
          <Link className="underline" href={p.lastActivity.href}>
            {p.lastActivity.label}
          </Link>{" "}
          ({formatRelative(p.lastActivity.at)})
        </p>
      )}
      <section className="card p-4" aria-labelledby="pl">
        <h2 id="pl" className="mb-3 text-lg font-semibold">
          Leçons
        </h2>
        <ul className="flex flex-col gap-3">
          {lessons.map((l) => {
            const ex = exercisesOf(l.id).filter((e) => e.usage !== "exam");
            const ok = ex.filter((e) => p.exercises[e.id]?.lastStatus === "correct").length;
            const best = l.examId ? bestExamScore(p, l.examId) : null;
            const attempts = l.examId ? (p.exams[l.examId]?.length ?? 0) : 0;
            return (
              <li key={l.id} className="flex flex-col gap-1">
                <Link href={`/cours/${l.id}`} className="font-medium underline-offset-2 hover:underline">
                  {l.number === null ? l.title : `Leçon ${l.number} : ${l.title}`}
                </Link>
                <span className="text-sm text-muted">
                  {STATE_LABEL[lessonState(p, l.id)]} · examen :{" "}
                  {best === null ? "non passé" : `meilleur score ${best} % (${attempts} tentative${attempts > 1 ? "s" : ""})`}
                </span>
                <ProgressBar value={ok} max={ex.length} label="Exercices réussis" />
              </li>
            );
          })}
        </ul>
      </section>
      <section className="card p-4" aria-labelledby="pk">
        <h2 id="pk" className="mb-3 text-lg font-semibold">
          Kana
        </h2>
        {(
          [
            ["Hiragana", HIRAGANA],
            ["Katakana", KATAKANA],
          ] as const
        ).map(([label, chars]) => (
          <div key={label} className="mb-3 flex flex-col gap-2">
            <p className="font-medium">{label}</p>
            <ProgressBar value={chars.filter((c) => isKanaStudied(p, c.id)).length} max={chars.length} label="Étudiés" />
            <ProgressBar
              value={chars.filter((c) => c.quizzable && isKanaMastered(p, c.id, "reading")).length}
              max={chars.filter((c) => c.quizzable).length}
              label="Maîtrisés en lecture"
            />
            <ProgressBar value={chars.filter((c) => isKanaMastered(p, c.id, "writing")).length} max={chars.length} label="Maîtrisés en écriture" />
          </div>
        ))}
        {p.kanaSessions.length > 0 && (
          <details className="text-sm">
            <summary className="cursor-pointer">Dernières séries</summary>
            <ul className="mt-2">
              {[...p.kanaSessions]
                .reverse()
                .slice(0, 10)
                .map((s) => (
                  <li key={s.startedAt}>
                    {s.script} · {s.exercise === "reading" ? "lecture" : "écriture"} : {s.correct}/{s.total} ({formatRelative(s.finishedAt ?? s.startedAt)})
                  </li>
                ))}
            </ul>
          </details>
        )}
      </section>
      <section className="card p-4" aria-labelledby="pe">
        <h2 id="pe" className="mb-3 text-lg font-semibold">
          Erreurs récurrentes
        </h2>
        {errors.length === 0 ? (
          <p className="text-sm text-muted">Aucune erreur enregistrée.</p>
        ) : (
          <ul className="flex flex-col gap-1 text-sm">
            {errors.map((e) => {
              const c = getConcept(e.conceptId);
              return (
                <li key={e.conceptId}>
                  {c ? (
                    <Link className="underline" href={`/cours/${c.lessonId}${c.sectionId ? `#${c.sectionId}` : ""}`}>
                      {c.label}
                    </Link>
                  ) : (
                    e.conceptId
                  )}{" "}
                  : {e.count} erreur{e.count > 1 ? "s" : ""}
                </li>
              );
            })}
          </ul>
        )}
        <Link href="/revisions" className="btn mt-3">
          Aller aux révisions
        </Link>
      </section>
    </div>
  );
}
