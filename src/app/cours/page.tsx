import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { ArrowRightIcon } from "@/components/icons";
import { LESSONS } from "@/content";
import { LessonBadge, LessonMarker } from "@/features/lessons/LessonStatus";

export const metadata: Metadata = { title: "Cours" };

export default function CoursePage() {
  return (
    <>
      <PageHeader eyebrow="Niveau 1" title="Cours" subtitle="Toutes les leçons sont ouvertes." />
      <ol className="flex flex-col gap-2.5">
        {LESSONS.map((l) =>
          l.status === "available" ? (
            <li key={l.id}>
              <Link href={`/cours/${l.id}`} className="card group flex items-center gap-4 p-4 sm:px-5">
                <LessonMarker lessonId={l.id} number={l.number} />
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-baseline gap-x-2">
                    <span className="font-semibold">{l.title}</span>
                    {l.japaneseTitle && (
                      <span lang="ja" className="font-jp text-sm text-muted">
                        {l.japaneseTitle}
                      </span>
                    )}
                  </span>
                  <span className="mt-0.5 line-clamp-2 block text-sm text-muted">{l.description}</span>
                </span>
                <LessonBadge examId={l.examId} />
                <ArrowRightIcon size={18} className="hidden shrink-0 text-faint transition-transform duration-300 group-hover:translate-x-1 sm:block" />
              </Link>
            </li>
          ) : (
            <li key={l.id} className="flex items-center gap-4 rounded-[var(--radius)] border border-dashed border-line px-4 py-3 sm:px-5">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-sm text-faint tabular-nums">{l.number}</span>
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-baseline gap-x-2 text-muted">
                  <span className="font-medium">{l.title}</span>
                  <span lang="ja" className="font-jp text-sm">
                    {l.japaneseTitle}
                  </span>
                </span>
                <span className="text-xs text-faint">Absente du PDF fourni</span>
              </span>
            </li>
          ),
        )}
      </ol>
    </>
  );
}
