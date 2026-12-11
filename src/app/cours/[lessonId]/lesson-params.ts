import { notFound } from "next/navigation";
import { getModule, LESSONS } from "@/content";

export function availableLessonParams() {
  return LESSONS.filter((l) => l.status === "available").map((l) => ({ lessonId: l.id }));
}

export function lessonParams() {
  return LESSONS.map((l) => ({ lessonId: l.id }));
}

export async function moduleFrom(params: Promise<{ lessonId: string }>) {
  const { lessonId } = await params;
  const m = getModule(lessonId);
  if (!m) notFound();
  return m;
}
