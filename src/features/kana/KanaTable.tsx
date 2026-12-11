"use client";

import { groupsOf } from "@/content/kana";
import { isKanaMastered, isKanaStudied } from "@/features/progress/progress";
import { useProgress } from "@/stores/progressStore";
import type { KanaScript } from "@/types/kana";

const TITLES = {
  main: "Kana de base",
  dakuten: "Dakuten et handakuten",
  combination: "Combinaisons (yōon)",
  extended: "Sons étendus des mots étrangers",
  small: "Petits kana et voyelle longue",
} as const;

/** Kana table by rows, with a marker for studied (•) and mastered (✓) characters. */
export function KanaTable({ script }: { script: KanaScript }) {
  const progress = useProgress();
  return (
    <div className="flex flex-col gap-6">
      {groupsOf(script).map((g) => (
        <section key={g.id} aria-labelledby={`t-${g.id}`}>
          <h2 id={`t-${g.id}`} className="mb-2 text-lg font-semibold">
            {TITLES[g.id]}
          </h2>
          <div className="flex flex-wrap gap-2">
            {g.rows.map((row) => (
              <ul key={row.id} className="card flex min-w-16 flex-col items-center gap-1 p-2" aria-label={`Ligne ${row.label}`}>
                {row.characters.map((c) => {
                  const mastered = progress && isKanaMastered(progress, c.id, "reading") && isKanaMastered(progress, c.id, "writing");
                  const studied = progress && isKanaStudied(progress, c.id);
                  return (
                    <li key={c.id} className="flex flex-col items-center leading-tight" title={c.note}>
                      <span lang="ja" className="font-jp text-2xl">
                        {c.char}
                      </span>
                      <span className="text-xs text-muted">
                        {c.romaji[0] || "—"}
                        {mastered ? " ✓" : studied ? " •" : ""}
                      </span>
                    </li>
                  );
                })}
              </ul>
            ))}
          </div>
        </section>
      ))}
      <p className="text-xs text-muted">• étudié · ✓ maîtrisé (3 bonnes réponses d&apos;affilée en lecture et en écriture).</p>
    </div>
  );
}
