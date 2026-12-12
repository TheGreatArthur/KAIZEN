import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/PageHeader";
import { RomajiScope, RomajiToggle } from "@/features/lessons/RomajiScope";
import { getModule } from "@/content";
import { ExamSession } from "@/features/exams/ExamSession";
import { availableLessonParams, moduleFrom } from "../lesson-params";

export const generateStaticParams = availableLessonParams;

export async function generateMetadata({ params }: PageProps<"/cours/[lessonId]/examen">): Promise<Metadata> {
  const { lessonId } = await params;
  return { title: `Micro-examen : ${getModule(lessonId)?.lesson.title ?? ""}` };
}

export default async function ExamPage({ params }: PageProps<"/cours/[lessonId]/examen">) {
  const { lesson, exercises, exam } = await moduleFrom(params);
  if (!exam) notFound();
  const pool = exercises.filter((e) => exam.questionIds.includes(e.id));
  return (
    <>
      <PageHeader title={`Micro-examen : ${lesson.title}`} back={{ href: `/cours/${lesson.id}`, label: `← ${lesson.title}` }} />
      <RomajiScope>
        <div className="-mt-4 mb-4 flex justify-end">
          <RomajiToggle />
        </div>
        <ExamSession exam={exam} lessonId={lesson.id} lessonTitle={lesson.title} pool={pool} />
      </RomajiScope>
    </>
  );
}
