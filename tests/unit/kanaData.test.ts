import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { HIRAGANA, KATAKANA, findCharacter, groupsOf } from "@/content/kana";

describe.each([
  ["hiragana", HIRAGANA],
  ["katakana", KATAKANA],
] as const)("%s data", (script, chars) => {
  it("contains 46 main kana, 25 dakuten and 33 combinations", () => {
    const count = (g: string) => chars.filter((c) => c.group === g).length;
    expect(count("main")).toBe(46);
    expect(count("dakuten")).toBe(25);
    expect(count("combination")).toBe(33);
  });

  it("has unique stable ids", () => {
    const ids = chars.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("references existing KanjiVG files and known stroke counts", () => {
    for (const c of chars) {
      expect(c.strokeCount, c.char).toBeGreaterThan(0);
      for (const p of c.svgPath) expect(existsSync(join(process.cwd(), "public", p)), p).toBe(true);
    }
  });

  it("keeps the empty slots of the や and わ rows", () => {
    const rows = groupsOf(script)[0].rows;
    expect(rows.map((r) => r.id)).toEqual(["a", "ka", "sa", "ta", "na", "ha", "ma", "ya", "ra", "wa"]);
    expect(rows.find((r) => r.id === "ya")!.characters.map((c) => c.slot)).toEqual([0, 2, 4]);
    expect(rows.find((r) => r.id === "wa")!.characters.map((c) => c.slot)).toEqual([0, 4, 5]);
  });

  it("excludes small kana from reading quizzes", () => {
    for (const c of chars.filter((ch) => ch.group === "small")) expect(c.quizzable).toBe(false);
  });
});

describe("kana lookup", () => {
  it("finds both scripts", () => {
    expect(findCharacter("hira-ka")?.char).toBe("か");
    expect(findCharacter("kata-ka")?.char).toBe("カ");
    expect(findCharacter("hira-di")?.char).toBe("ぢ");
  });
  it("katakana has the extended sounds used by loanwords", () => {
    const chars = KATAKANA.map((c) => c.char);
    for (const k of ["ファ", "ティ", "ヴァ", "ッ", "ー"]) expect(chars).toContain(k);
  });
});
