import type { ExerciseInput, LessonModuleInput, SourceReference } from "@/types/content";

/** Content taken from the PDF (physical pages 1–56). */
export function pdf(pages: number[], originalExerciseId?: string, note?: string): SourceReference {
  return { origin: "pdf", pages, ...(originalExerciseId ? { originalExerciseId } : {}), ...(note ? { note } : {}) };
}

/** Content written for the app, reusing notions of the PDF in new contexts. */
export function supp(note?: string, pages: number[] = []): SourceReference {
  return { origin: "supplementary", pages, ...(note ? { note } : {}) };
}

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;
export type ExerciseDraft = DistributiveOmit<ExerciseInput, "lessonId">;

/** Binds exercise drafts to their lesson, so every exercise belongs to exactly one lesson. */
export function forLesson(lessonId: string, drafts: ExerciseDraft[]): ExerciseInput[] {
  return drafts.map((d) => ({ ...d, lessonId }) as ExerciseInput);
}

export type { LessonModuleInput };
