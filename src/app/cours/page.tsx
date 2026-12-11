import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { LESSONS } from "@/content";
import { LessonBadge } from "@/features/lessons/LessonStatus";

export const metadata: Metadata = { title: "Cours" };

export default function CoursePage() {
  return (
    <>
      <PageHeader title="Cours : japonais niveau 1" subtitle="Les leçons suivent l'ordre du support de cours. Aucune leçon n'est verrouillée." />
      <ol className="flex flex-col gap-2">
        {LESSONS.map((l) => (
          <li key={l.id}>
            {l.status === "available" ? (
              <Link href={`/cours/${l.id}`} className="card flex flex-col gap-1 p-4 hover:bg-card-muted">
                <span className="text-sm text-muted">{l.number === null ? "Chapitre préliminaire" : `Leçon ${l.number}`}</span>
                <span className="font-semibold">
                  {l.title}
                  {l.japaneseTitle && (
                    <span lang="ja" className="ml-2 font-jp font-normal">
                      {l.japaneseTitle}
                    </span>
                  )}
                </span>
                <span className="text-sm">{l.description}</span>
                <LessonBadge lessonId={l.id} examId={l.examId} />
              </Link>
            ) : (
              <div className="card flex flex-col gap-1 p-4 opacity-75">
                <span className="text-sm text-muted">Leçon {l.number} · absente du PDF fourni</span>
                <span className="font-semibold">
                  {l.title}
                  <span lang="ja" className="ml-2 font-jp font-normal">
                    {l.japaneseTitle}
                  </span>
                </span>
                <span className="text-sm">{l.description}</span>
              </div>
            )}
          </li>
        ))}
      </ol>
    </>
  );
}
