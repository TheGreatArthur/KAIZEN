import { Fragment } from "react";
import { segmentJapanese } from "@/lib/japanese/romaji";

/**
 * Text with the romaji of each Japanese word written underneath (ruby).
 * The readings carry the `romaji` class, so the romaji switch hides them.
 * `romaji={false}` renders the text alone (exercises where the reading is the answer).
 */
export function JaText({ text, romaji = true }: { text: string; romaji?: boolean }) {
  if (!romaji) return <>{text}</>;
  return (
    <>
      {segmentJapanese(text).map((s, i) =>
        s.romaji ? (
          <ruby key={i} lang="ja" className="ja-ruby">
            {s.text}
            <rt className="romaji">{s.romaji}</rt>
          </ruby>
        ) : (
          <Fragment key={i}>{s.text}</Fragment>
        ),
      )}
    </>
  );
}
