"use client";

import Link from "next/link";
import { ArrowRightIcon } from "@/components/icons";
import { ProgressRing } from "@/components/ProgressRing";
import { LESSONS } from "@/content";
import { lessonState } from "@/features/progress/progress";
import { dueItems } from "@/features/review/srs";
import { formatRelative } from "@/lib/format";
import { useProgress } from "@/stores/progressStore";

/** Resume block: course progress, next lesson and due reviews. */
export function HomeDashboard() {
  const p = useProgress();
  if (!p) return <div className="card h-36" aria-hidden />;
  const available = LESSONS.filter((l) => l.status === "available");
  const done = available.filter((l) => lessonState(p, l.id) === "completed").length;
  const next = available.find((l) => lessonState(p, l.id) !== "completed");
  const due = dueItems(p.review, new Date()).length;
  return (
    <section className="card flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-6" aria-labelledby="resume">
      <ProgressRing value={available.length ? done / available.length : 0} size={84} stroke={7} label={`${done} leçons terminées sur ${available.length}`}>
        <span className="flex flex-col items-center leading-none">
          <span className="text-lg">{done}</span>
          <span className="text-[0.65rem] font-normal text-muted">/ {available.length}</span>
        </span>
      </ProgressRing>
      <div className="min-w-0 flex-1">
        <h2 id="resume" className="text-xl font-semibold">
          {next ? (lessonState(p, next.id) === "new" ? "À suivre" : "Reprendre") : "Cours terminé"}
        </h2>
        {next && <p className="mt-0.5 truncate text-muted">{next.number === null ? next.title : `Leçon ${next.number} · ${next.title}`}</p>}
        {p.lastActivity && (
          <p className="mt-1 text-sm text-faint">
            Dernière activité :{" "}
            <Link className="underline underline-offset-2 hover:text-ink" href={p.lastActivity.href}>
              {p.lastActivity.label}
            </Link>
            , {formatRelative(p.lastActivity.at)}
          </p>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        {next && (
          <Link href={`/cours/${next.id}`} className="btn-primary">
            {lessonState(p, next.id) === "new" ? "Commencer" : "Continuer"} <ArrowRightIcon size={18} />
          </Link>
        )}
        <Link href="/revisions" className="btn">
          Révisions
          <span className={`chip ${due ? "bg-accent-soft! text-accent-ink!" : ""}`}>{due}</span>
        </Link>
      </div>
    </section>
  );
}
