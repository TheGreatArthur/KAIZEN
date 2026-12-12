import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { ArrowLeftIcon, ArrowRightIcon, PenIcon, TargetIcon } from "@/components/icons";
import { AudioNotice } from "@/components/SpeakButton";
import { getModule, neighbours } from "@/content";
import { LessonSections } from "@/features/lessons/LessonSections";
import { LessonTracker } from "@/features/lessons/LessonStatus";
import { JaText } from "@/components/JaText";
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
  const eyebrow = lesson.number === null ? "Chapitre préliminaire" : `Leçon ${lesson.number}`;

  if (lesson.status === "missing") {
    return (
      <>
        <PageHeader eyebrow={eyebrow} title={lesson.title} japanese={lesson.japaneseTitle ?? undefined} back={{ href: "/cours", label: "Cours" }} />
        <p className="card p-5 text-muted">Leçon annoncée au sommaire, absente du PDF fourni.</p>
      </>
    );
  }

  const practiceCount = exercises.filter((e) => e.usage !== "exam").length;
  const actions = (
    <div className="flex flex-wrap gap-2">
      <Link href={`/cours/${lesson.id}/exercices`} className="btn-primary">
        <PenIcon size={18} /> S&apos;entraîner <span className="opacity-75">· {practiceCount}</span>
      </Link>
      {lesson.examId && (
        <Link href={`/cours/${lesson.id}/examen`} className="btn">
          <TargetIcon size={18} /> Micro-examen
        </Link>
      )}
    </div>
  );

  return (
    <RomajiScope>
      <PageHeader
        eyebrow={eyebrow}
        title={lesson.title}
        japanese={lesson.japaneseTitle ?? undefined}
        subtitle={lesson.description}
        back={{ href: "/cours", label: "Cours" }}
      />
      <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-3">
        {actions}
        <span className="hidden h-6 w-px bg-line sm:block" aria-hidden />
        <LessonTracker lessonId={lesson.id} title={lesson.title} />
        <RomajiToggle />
      </div>
      <AudioNotice />
      {lesson.objectives.length > 0 && (
        <section className="card mb-4 p-5 sm:p-6" aria-labelledby="objectifs">
          <h2 id="objectifs" className="eyebrow mb-3">
            Objectifs
          </h2>
          <ul className="flex flex-col gap-2">
            {lesson.objectives.map((o) => (
              <li key={o} className="flex gap-3">
                <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                <span>
                  <JaText text={o} />
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
      <LessonSections sections={lesson.sections} />
      <section className="card mt-6 flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6" aria-label="Suite">
        {actions}
        <nav aria-label="Leçons voisines" className="flex flex-wrap gap-2">
          {previous && (
            <Link href={`/cours/${previous.id}`} className="btn text-sm" title={previous.title}>
              <ArrowLeftIcon size={17} /> Précédente
            </Link>
          )}
          {next && (
            <Link href={`/cours/${next.id}`} className="btn text-sm" title={next.title}>
              Suivante <ArrowRightIcon size={17} />
            </Link>
          )}
        </nav>
      </section>
    </RomajiScope>
  );
}
