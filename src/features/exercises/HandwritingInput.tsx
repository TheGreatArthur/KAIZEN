"use client";

import { useEffect, useState } from "react";
import { findCharacter } from "@/content/kana";
import { DrawingCanvas, type DrawnStroke } from "@/features/kana/handwriting/DrawingCanvas";
import { type GlyphStroke, loadGlyph } from "@/features/kana/handwriting/glyph";
import { GlyphPaths } from "@/features/kana/handwriting/GlyphPaths";
import { matchStrokes, type Tolerance } from "@/features/kana/handwriting/strokeMatcher";

/** Writing box used inside lesson exercises: the score is computed when the learner validates the drawing. */
export function HandwritingInput({
  characterId,
  tolerance,
  disabled,
  revealModel,
  onScore,
}: {
  characterId: string;
  tolerance: Tolerance;
  disabled: boolean;
  revealModel: boolean;
  onScore: (score: number | null, passed: boolean) => void;
}) {
  const character = findCharacter(characterId);
  const [glyph, setGlyph] = useState<GlyphStroke[]>([]);
  const [strokes, setStrokes] = useState<DrawnStroke[]>([]);

  useEffect(() => {
    if (!character) return;
    let cancelled = false;
    loadGlyph(character.svgPath).then((g) => !cancelled && setGlyph(g));
    return () => {
      cancelled = true;
    };
  }, [character]);

  useEffect(() => {
    if (!strokes.length || !glyph.length) return onScore(null, false);
    const r = matchStrokes(
      strokes.map((s) => s.points),
      glyph.map((g) => g.points),
      tolerance,
    );
    onScore(r.score, r.passed);
    // onScore is a fresh closure on every render of the parent: only drawing changes matter here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [strokes, glyph, tolerance]);

  if (!character) return <p className="text-error-ink">Caractère introuvable : {characterId}</p>;
  return (
    <div className="flex flex-col items-center gap-2">
      <DrawingCanvas
        strokes={strokes}
        onStrokeEnd={(s) => setStrokes((prev) => [...prev, s])}
        disabled={disabled}
        maxSize={260}
        label={`Case d'écriture : tracez ${character.romaji[0]}`}
        underlay={
          revealModel && (
            <g style={{ stroke: "var(--sheet-model)" }}>
              <GlyphPaths strokes={glyph} width={5} />
            </g>
          )
        }
      />
      <div className="flex gap-2">
        <button type="button" className="btn text-sm" disabled={disabled || !strokes.length} onClick={() => setStrokes((s) => s.slice(0, -1))}>
          Annuler le trait
        </button>
        <button type="button" className="btn text-sm" disabled={disabled || !strokes.length} onClick={() => setStrokes([])}>
          Effacer
        </button>
      </div>
      <p className="text-xs text-muted">Comparaison approximative avec le modèle : à prendre comme une indication.</p>
    </div>
  );
}
