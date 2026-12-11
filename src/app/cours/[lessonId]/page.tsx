import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { AudioNotice } from "@/components/SpeakButton";
import { getModule, neighbours } from "@/content";
import { LessonSections } from "@/features/lessons/LessonSections";
import { LessonTracker } from "@/features/lessons/LessonStatus";
import { RomajiScope, RomajiToggle } from "@/features/lessons/RomajiScope";
import { lessonParams, moduleFrom } from "./lesson-params";

export const generateStaticParams = lessonParams;

export async function generateMetadata({ params }: PageProps<"/cours/[lessonId]">): Promise<Metadata> {
  const { lessonId } = await params;
  return { title: getModule(lessonId)?.lesson.title ?? "Leçon" };
}

export default async function LessonPage({ params }: PageProps<"/cours/[lessonId]">) {
  const { lesson, exercises } = await moduleFrom(params);
  const { previous, next } = neighbours(lesson.id);
  const heading = lesson.number === null ? lesson.title : `Leçon ${lesson.number} : ${lesson.title}`;

  if (lesson.status === "missing") {
    return (
      <>
        <PageHeader title={heading} back={{ href: "/cours", label: "← Cours" }} />
        <p className="card p-4">
          Cette leçon figure dans le sommaire du PDF (pages 4 à 6) mais ses pages ne sont pas présentes dans le fichier fourni. Seuls le titre
          et les notions annoncées sont connus : {lesson.description} Aucun contenu n&apos;a été inventé.
        </p>
      </>
    );
  }

  const practiceCount = exercises.filter((e) => e.usage !== "exam").length;
  return (
    <>
      <PageHeader title={heading} subtitle={lesson.description} back={{ href: "/cours", label: "← Cours" }} />
      {lesson.japaneseTitle && (
        <p lang="ja" className="-mt-6 mb-6 font-jp text-xl">
          {lesson.japaneseTitle}
        </p>
      )}
      <div className="mb-4 flex flex-wrap items-center gap-x-6 gap-y-2">
        <LessonTracker lessonId={lesson.id} title={lesson.title} />
        <RomajiToggle />
        <AudioNotice />
      </div>
      {lesson.objectives.length > 0 && (
        <section className="card mb-4 p-4" aria-labelledby="objectifs">
          <h2 id="objectifs" className="mb-2 text-lg font-semibold">
            Objectifs
          </h2>
          <ul className="list-disc pl-5">
            {lesson.objectives.map((o) => (
              <li key={o}>{o}</li>
            ))}
          </ul>
        </section>
      )}
      <RomajiScope>
        <LessonSections sections={lesson.sections} />
      </RomajiScope>
      <nav aria-label="Suite de la leçon" className="mt-6 flex flex-wrap gap-2">
        <Link href={`/cours/${lesson.id}/exercices`} className="btn-primary">
          S&apos;entraîner ({practiceCount} exercices)
        </Link>
        {lesson.examId && (
          <Link href={`/cours/${lesson.id}/examen`} className="btn">
            Passer le micro-examen
          </Link>
        )}
        {next && (
          <Link href={`/cours/${next.id}`} className="btn">
            Leçon suivante : {next.title}
          </Link>
        )}
        {previous && (
          <Link href={`/cours/${previous.id}`} className="btn">
            ← {previous.title}
          </Link>
        )}
      </nav>
    </>
  );
}
