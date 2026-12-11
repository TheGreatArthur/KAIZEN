import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { MODULES, READING_DICTIONARY } from "@/content";
import { type AnswerValue, evaluate } from "@/features/exercises/evaluate";
import { canonicalAnswer } from "@/lib/corrections/patterns";
import { HIRAGANA, KATAKANA } from "@/content/kana";
import { buildManifest, checkIntegrity, patternSyntaxError } from "@/lib/validation/integrity";
import catalogue from "@/content/drawings.json";
import { VOCABULARY_DRAWINGS } from "@/content/vocabulary-drawings";
import type { Illustration } from "@/types/content";

const VOCABULARY_DRAWINGS_KEYS = Object.values(VOCABULARY_DRAWINGS);

const MANIFEST_PATH = join(process.cwd(), "src/content/source-manifest.json");

describe("content integrity", () => {
  it("has no integrity issue", () => {
    const issues = checkIntegrity(MODULES, new Set([...HIRAGANA, ...KATAKANA].map((c) => c.id)));
    expect(issues.map((i) => `${i.code} ${i.id}: ${i.message}`)).toEqual([]);
  });

  it("references existing illustration files and drawings", () => {
    const illustrations: Illustration[] = [];
    for (const m of MODULES) {
      for (const s of m.lesson.sections) if (s.kind === "illustration") illustrations.push(s.illustration);
      for (const e of m.exercises) if (e.illustration) illustrations.push(e.illustration);
    }
    const drawings = new Set<string>(VOCABULARY_DRAWINGS_KEYS);
    for (const i of illustrations) {
      const scene = i.scene;
      if (scene?.kind === "tiles") scene.items.forEach((t) => t.drawings.forEach((d) => drawings.add(d)));
      if (scene?.kind === "conversation") [scene.left.drawing, scene.right.drawing].forEach((d) => drawings.add(d));
    }
    const missingFiles = illustrations.flatMap((i) => (i.src && !existsSync(join(process.cwd(), "public", i.src)) ? [i.src] : []));
    const unknown = [...drawings].filter((d) => !(d in catalogue) || !existsSync(join(process.cwd(), "public/drawings", `${d}.svg`)));
    expect(missingFiles).toEqual([]);
    expect(unknown).toEqual([]);
  });

  it("keeps lessons in PDF order", () => {
    const orders = MODULES.map((m) => m.lesson.order);
    expect(orders).toEqual([...orders].sort((a, b) => a - b));
    expect(new Set(orders).size).toBe(orders.length);
  });

  it("source manifest is up to date (WRITE_MANIFEST=1 to regenerate)", () => {
    const manifest = JSON.stringify(buildManifest(MODULES), null, 2) + "\n";
    if (process.env.WRITE_MANIFEST === "1") writeFileSync(MANIFEST_PATH, manifest);
    expect(readFileSync(MANIFEST_PATH, "utf8")).toBe(manifest);
  });
});

describe("patternSyntaxError", () => {
  it("accepts valid patterns", () => {
    expect(patternSyntaxError("(わたしは)[しち|なな]じ")).toBeNull();
    expect(patternSyntaxError("[a|(b)c]")).toBeNull();
  });
  it("rejects | outside brackets and unbalanced groups", () => {
    expect(patternSyntaxError("(a|b)")).not.toBeNull();
    expect(patternSyntaxError("a|b")).not.toBeNull();
    expect(patternSyntaxError("[a|b")).not.toBeNull();
    expect(patternSyntaxError("(a]")).not.toBeNull();
  });
});

describe("expected answers grade as correct", () => {
  const exercises = MODULES.flatMap((m) => m.exercises).filter((e) => e.type !== "handwriting");
  const fill = (p: string) => canonicalAnswer(p).replaceAll("*", "マルタン");

  it.each(exercises.map((e) => [e.id, e] as const))("%s", (_, e) => {
    let answer: AnswerValue;
    switch (e.type) {
      case "choice":
        answer = { type: "choice", value: e.correction.acceptedAnswers[0] };
        break;
      case "text":
        answer = { type: "text", value: fill(e.correction.acceptedAnswers[0]) };
        break;
      case "fill":
        answer = { type: "fill", values: e.blanks.map((b) => fill(b.accepted[0])) };
        break;
      case "order":
        answer = { type: "order", tokens: e.tokens };
        break;
      case "match":
        answer = { type: "match", pairs: Object.fromEntries(e.pairs.map((p) => [p.left, p.right])) };
        break;
      case "dialogue":
        answer = { type: "dialogue", values: e.lines.map((l) => ("accepted" in l ? fill(l.accepted[0]) : "")) };
        break;
      default:
        return;
    }
    expect(evaluate(e, answer, READING_DICTIONARY).status).toBe("correct");
  });
});
