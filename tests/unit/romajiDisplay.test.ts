import { describe, expect, it } from "vitest";
import { segmentJapanese, wordRomaji } from "@/lib/japanese/romaji";

describe("display romaji", () => {
  it("reads words, particles and katakana", () => {
    expect(wordRomaji("わたしは")).toBe("watashiwa");
    expect(wordRomaji("は")).toBe("wa");
    expect(wordRomaji("こんにちは")).toBe("konnichiwa");
    expect(wordRomaji("うちへ")).toBe("uchie");
    expect(wordRomaji("ほんを")).toBe("hon'o");
    expect(wordRomaji("がっこう")).toBe("gakkô");
    expect(wordRomaji("コーヒー")).toBe("kôhii");
    expect(wordRomaji("９じ")).toBe("9ji");
    expect(wordRomaji("おおきい")).toBe("ôkii");
    expect(wordRomaji("スーツ")).toBe("sûtsu");
    expect(wordRomaji("きのう")).toBe("kinô");
  });

  it("keeps French and punctuation apart", () => {
    expect(segmentJapanese("Adjectif en -i : この うちは、おおきいです。")).toEqual([
      { text: "Adjectif en -i : " },
      { text: "この", romaji: "kono" },
      { text: " " },
      { text: "うちは", romaji: "uchiwa" },
      { text: "、" },
      { text: "おおきいです", romaji: "ôkiidesu" },
      { text: "。" },
    ]);
    expect(segmentJapanese("1 200 円")).toEqual([{ text: "1 200 円" }]);
  });
});
