import type { z } from "zod";
import type {
  conceptSchema,
  correctionSchema,
  examSchema,
  exerciseSchema,
  illustrationSchema,
  sceneItemSchema,
  sceneSchema,
  japaneseTextSchema,
  lessonModuleSchema,
  lessonSchema,
  lessonSectionSchema,
  sourceReferenceSchema,
  vocabularySchema,
} from "@/schemas/content";

export type SourceReference = z.infer<typeof sourceReferenceSchema>;
export type JapaneseText = z.infer<typeof japaneseTextSchema>;
export type Illustration = z.infer<typeof illustrationSchema>;
export type Scene = z.infer<typeof sceneSchema>;
export type SceneItem = z.infer<typeof sceneItemSchema>;
export type LessonSection = z.infer<typeof lessonSectionSchema>;
export type Vocabulary = z.infer<typeof vocabularySchema>;
export type Concept = z.infer<typeof conceptSchema>;
export type Correction = z.infer<typeof correctionSchema>;
export type Exercise = z.infer<typeof exerciseSchema>;
export type ExerciseType = Exercise["type"];
export type Lesson = z.infer<typeof lessonSchema>;
export type MicroExam = z.infer<typeof examSchema>;
export type LessonModule = z.infer<typeof lessonModuleSchema>;

/** Input type of content authors: defaults of the schemas may be omitted. */
export type LessonModuleInput = z.input<typeof lessonModuleSchema>;
export type ExerciseInput = z.input<typeof exerciseSchema>;
