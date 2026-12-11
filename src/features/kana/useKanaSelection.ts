"use client";

import { setPreferences } from "@/features/progress/progress";
import { updateProgress, useProgress } from "@/stores/progressStore";
import type { KanaScript } from "@/types/kana";

export type KanaExercise = "reading" | "writing";

const DEFAULT_SELECTION = ["a"];

export function selectionKey(script: KanaScript, exercise: KanaExercise): string {
  return `${script}:${exercise}`;
}

/** Selected kana rows of an exercise, stored in the progress preferences. `null` before hydration. */
export function useKanaSelection(script: KanaScript, exercise: KanaExercise) {
  const progress = useProgress();
  const key = selectionKey(script, exercise);
  const selected = progress ? (progress.preferences.kanaSelection[key] ?? DEFAULT_SELECTION) : null;
  const setSelected = (rows: string[]) =>
    updateProgress((p, now) => setPreferences(p, { kanaSelection: { ...p.preferences.kanaSelection, [key]: rows } }, now));
  return { selected, setSelected };
}
