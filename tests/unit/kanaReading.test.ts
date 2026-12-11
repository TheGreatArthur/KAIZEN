import { describe, expect, it } from "vitest";
import { allVocabulary } from "@/content";
import { HIRAGANA, KATAKANA } from "@/content/kana";
import { buildChoiceQuestions } from "@/features/kana/reading/choices";
import { charactersForRows } from "@/features/kana/reading/quiz";
import { readingWords, segmentKana, wordsForCharacters } from "@/features/kana/reading/words";
import { seededRandom } from "@/features/exams/exam";

describe("word selection", () => {
  it("segments combinations and keeps marks apart", () => {
    expect(segmentKana("コンピューター")).toEqual(["コ", "ン", "ピュ", "ー", "タ", "ー"]);
    expect(segmentKana("きって")).toEqual(["き", "っ", "て"]);
  });

  it("only offers words made of studied kana", () => {
    const words = readingWords("hiragana", allVocabulary());
    const studied = charactersForRows(HIRAGANA, ["a", "na", "ka"]);
    const offered = wordsForCharacters(words, studied).map((w) => w.word);
    expect(offered).toContain("いぬ");
    expect(offered).toContain("ねこ");
    expect(offered).not.toContain("さかな");
    const known = new Set(studied.map((c) => c.char));
    for (const w of offered) for (const u of segmentKana(w)) expect(known.has(u) || ["っ", "ー"].includes(u)).toBe(true);
  });

  it("katakana words need their combinations", () => {
    const words = readingWords("katakana", allVocabulary());
    const base = charactersForRows(KATAKANA, ["a", "ka", "sa", "ta", "na", "ha", "ma", "ya", "ra", "wa"]);
    expect(wordsForCharacters(words, base).map((w) => w.word)).not.toContain("コンピューター");
    const withDakuten = [...base, ...KATAKANA.filter((c) => c.group !== "main")];
    expect(wordsForCharacters(words, withDakuten).map((w) => w.word)).toContain("コンピューター");
  });
});

describe("choice questions", () => {
  it("offers 4 distinct options, never two with the same reading", () => {
    const selection = charactersForRows(
      HIRAGANA.filter((c) => c.quizzable),
      ["ta", "sa", "da", "za"],
    );
    const qs = buildChoiceQuestions(
      selection,
      HIRAGANA.filter((c) => c.quizzable),
      4,
      seededRandom(3),
    );
    expect(qs).toHaveLength(selection.length);
    for (const q of qs) {
      expect(q.options).toHaveLength(4);
      expect(q.options).toContain(q.character);
      const readings = q.options.map((o) => o.romaji[0]);
      expect(new Set(readings).size).toBe(4);
    }
  });
});
