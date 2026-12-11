"use client";

import type { ReactNode } from "react";
import { setPreferences } from "@/features/progress/progress";
import { updateProgress, useProgress } from "@/stores/progressStore";

/** Hides `.romaji` elements of its subtree when the learner turned romaji off. */
export function RomajiScope({ children }: { children: ReactNode }) {
  const progress = useProgress();
  const show = progress?.preferences.showRomaji ?? true;
  return <div data-romaji={show ? "on" : "off"}>{children}</div>;
}

export function RomajiToggle() {
  const progress = useProgress();
  if (!progress) return null;
  const show = progress.preferences.showRomaji;
  return (
    <label className="flex min-h-11 items-center gap-2 text-sm">
      <input type="checkbox" checked={show} onChange={(e) => updateProgress((p, now) => setPreferences(p, { showRomaji: e.target.checked }, now))} />
      Afficher les romaji
    </label>
  );
}
