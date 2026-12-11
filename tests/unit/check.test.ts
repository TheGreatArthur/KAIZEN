import { describe, expect, it } from "vitest";
import { checkText } from "@/lib/corrections/check";
import { canonicalAnswer, expandPattern } from "@/lib/corrections/patterns";
import { timeReading } from "@/lib/japanese/numbers";
import { toComparable } from "@/lib/japanese/normalize";

const ok = (input: string, patterns: string[], kind: "japanese" | "french" = "japanese", opts = {}) => checkText(input, patterns, kind, opts).status;

describe("answer patterns", () => {
  it("expands optional parts and alternatives", () => {
    expect(expandPattern("(わたしは)[しち|なな]じ")).toEqual(["わたしはしちじ", "わたしはななじ", "しちじ", "ななじ"]);
    expect(canonicalAnswer("(わたしは)がくせいです")).toBe("わたしはがくせいです");
  });
});

describe("normalization", () => {
  it("ignores punctuation, spaces and width, and reads katakana as hiragana", () => {
    expect(toComparable("わたしは、がくせい です。").forms).toContain("わたしはがくせいです");
    expect(ok("コーヒー", ["こおひい"])).toBe("correct");
  });
});

describe("checkText — Japanese", () => {
  it("accepts kana and romaji, with long vowel spellings", () => {
    expect(ok("watashi wa gakusei desu", ["わたしはがくせいです"])).toBe("correct");
    expect(ok("sensê", ["せんせい"])).toBe("correct");
    expect(ok("kōhī", ["コーヒー"])).toBe("correct");
    expect(ok("konnichiwa", ["こんにちは"])).toBe("correct");
    expect(ok("kinyoubi", ["きんようび"])).toBe("correct");
  });

  it("does not hide particle errors written in kana", () => {
    const r = checkText("わたしわがくせいです", ["わたしはがくせいです"], "japanese");
    expect(r.status).toBe("incorrect");
    expect(r.hints).toContain("particle");
  });

  it("reports dakuten, small kana and long vowel mistakes", () => {
    expect(checkText("かくせいです", ["がくせいです"], "japanese").hints).toContain("dakuten");
    expect(checkText("きつて", ["きって"], "japanese").hints).toContain("small-kana");
    expect(checkText("がくせです", ["がくせいです"], "japanese").hints).toContain("long-vowel");
    expect(ok("おばさん", ["おばあさん"])).toBe("incorrect");
  });

  it("rejects near misses", () => {
    expect(ok("wana", ["はな"])).toBe("incorrect");
  });

  it("reads digits unless disabled", () => {
    expect(ok("ごぜん9じからごご3じまでです", [`${timeReading(9, 0, "am")}から${timeReading(3, 0, "pm")}までです`])).toBe("correct");
    expect(ok("2,000えんです", ["にせんえんです"])).toBe("correct");
    expect(ok("7", ["[なな|しち]"], "japanese", { acceptDigits: false })).toBe("incorrect");
  });

  it("supports the * wildcard for personal answers", () => {
    expect(ok("わたしはマルタンです", ["わたしは*です"])).toBe("correct");
  });

  it("accepts kanji listed in the reading dictionary", () => {
    expect(ok("学生です", ["がくせいです"], "japanese", { dictionary: [["学生", "がくせい"]] })).toBe("correct");
  });
});

describe("checkText — French", () => {
  it("ignores case, accents and punctuation; handles optional parts", () => {
    expect(ok("Je suis étudiante.", ["je suis etudiant(e)"], "french")).toBe("correct");
    expect(ok("je suis etudiant", ["je suis étudiant(e)"], "french")).toBe("correct");
  });
  it("reports open answers as unrecognized instead of wrong", () => {
    expect(checkText("bonjour madame", ["bonjour"], "french", { open: true }).status).toBe("unrecognized");
    expect(checkText("bonjour madame", ["bonjour"], "french").status).toBe("incorrect");
  });
});
