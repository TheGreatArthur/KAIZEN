import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/PageHeader";
import { RomajiScope, RomajiToggle } from "@/features/lessons/RomajiScope";
import { getModule } from "@/content";
import { PracticeSession } from "@/features/exercises/PracticeSession";
import { availableLessonParams, moduleFrom } from "../lesson-params";

export const generateStaticParams = availableLessonParams;

export async function generateMetadata({ params }: PageProps<"/cours/[lessonId]/exercices">): Promise<Metadata> {
  const { lessonId } = await params;
  return { title: `Exercices : ${getModule(lessonId)?.lesson.title ?? ""}` };
}

export default async function ExercisesPage({ params }: PageProps<"/cours/[lessonId]/exercices">) {
  const { lesson, exercises } = await moduleFrom(params);
  const practice = exercises.filter((e) => e.usage !== "exam");
  if (lesson.status !== "available" || practice.length === 0) notFound();
  return (
    <>
      <PageHeader
        title={`Exercices : ${lesson.title}`}
        subtitle="La correction s'affiche après chaque réponse."
        back={{ href: `/cours/${lesson.id}`, label: `← ${lesson.title}` }}
      />
      <RomajiScope>
        <div className="-mt-4 mb-4 flex justify-end">
          <RomajiToggle />
        </div>
        <PracticeSession lessonId={lesson.id} lessonTitle={lesson.title} exercises={practice} examHref={lesson.examId ? `/cours/${lesson.id}/examen` : null} />
      </RomajiScope>
    </>
  );
}
