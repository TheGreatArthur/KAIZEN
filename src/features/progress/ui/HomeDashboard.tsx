"use client";

import Link from "next/link";
import { LESSONS } from "@/content";
import { lessonState } from "@/features/progress/progress";
import { dueItems } from "@/features/review/srs";
import { formatRelative } from "@/lib/format";
import { useProgress } from "@/stores/progressStore";

/** Resume block: last activity, next lesson to study and number of due reviews. */
export function HomeDashboard() {
  const p = useProgress();
  if (!p) return <div className="card h-28 p-4" aria-hidden />;
  const next = LESSONS.find((l) => l.status === "available" && lessonState(p, l.id) !== "completed");
  const due = dueItems(p.review, new Date()).length;
  return (
    <section className="card flex flex-col gap-3 p-4" aria-labelledby="resume">
      <h2 id="resume" className="text-lg font-semibold">
        Reprendre
      </h2>
      {p.lastActivity && (
        <p>
          Dernière activité :{" "}
          <Link className="underline" href={p.lastActivity.href}>
            {p.lastActivity.label}
          </Link>{" "}
          <span className="text-sm text-muted">({formatRelative(p.lastActivity.at)})</span>
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        {next && (
          <Link href={`/cours/${next.id}`} className="btn-primary">
            {lessonState(p, next.id) === "new" ? "Commencer" : "Continuer"} : {next.number === null ? next.title : `leçon ${next.number}`}
          </Link>
        )}
        <Link href="/revisions" className="btn">
          Révisions ({due})
        </Link>
      </div>
    </section>
  );
}
