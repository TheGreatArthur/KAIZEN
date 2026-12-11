import type { KanaScript } from "@/types/kana";

export interface KanaWord {
  word: string;
  french: string;
  script: KanaScript;
  /** Lesson the word comes from, or `null` for the reading list required by the specifications. */
  lessonId: string | null;
}

/** Reading words listed in docs/SPECIFICATIONS.md (kana module). */
export const BASE_WORDS: KanaWord[] = [
  { word: "いぬ", french: "chien", script: "hiragana", lessonId: null },
  { word: "ねこ", french: "chat", script: "hiragana", lessonId: null },
  { word: "さかな", french: "poisson", script: "hiragana", lessonId: null },
  { word: "くるま", french: "voiture", script: "hiragana", lessonId: null },
  { word: "みず", french: "eau", script: "hiragana", lessonId: null },
  { word: "カメラ", french: "appareil photo", script: "katakana", lessonId: null },
  { word: "テレビ", french: "télévision", script: "katakana", lessonId: null },
  { word: "ホテル", french: "hôtel", script: "katakana", lessonId: null },
  { word: "コーヒー", french: "café", script: "katakana", lessonId: null },
  { word: "コンピューター", french: "ordinateur", script: "katakana", lessonId: null },
];
