import { type AnswerStatus, checkText, type HintCode, type TextKind } from "@/lib/corrections/check";
import { canonicalAnswer } from "@/lib/corrections/patterns";
import { widenJapaneseAnswers } from "@/lib/corrections/tolerance";
import type { ReadingDictionary } from "@/lib/japanese/normalize";
import type { Exercise } from "@/types/content";

/** Learner answer, by exercise type. */
export type AnswerValue =
  | { type: "choice"; value: string | null }
  | { type: "text"; value: string }
  | { type: "fill"; values: string[] }
  | { type: "order"; tokens: string[] }
  | { type: "match"; pairs: Record<string, string> }
  | { type: "dialogue"; values: string[] }
  | { type: "handwriting"; score: number | null; passed: boolean };

export interface PartResult {
  label: string;
  status: AnswerStatus;
  given: string;
  expected: string;
}

export interface Evaluation {
  status: AnswerStatus;
  /** Expected answer shown in the correction. */
  expected: string;
  hints: HintCode[];
  /** Per-blank / per-line / per-pair detail when the exercise has several parts. */
  parts: PartResult[];
  /** Plain text of the answer, stored in the progress document. */
  summary: string;
}

const JAPANESE = /[぀-ヿ一-鿿]/u;

function kindOf(pattern: string): TextKind {
  return JAPANESE.test(pattern) ? "japanese" : "french";
}

function combine(parts: PartResult[]): AnswerStatus {
  if (parts.every((p) => p.status === "correct")) return "correct";
  if (parts.some((p) => p.status === "incorrect")) return "incorrect";
  return "unrecognized";
}

export function emptyAnswer(e: Exercise): AnswerValue {
  switch (e.type) {
    case "choice":
      return { type: "choice", value: null };
    case "text":
      return { type: "text", value: "" };
    case "fill":
      return { type: "fill", values: e.blanks.map(() => "") };
    case "order":
      return { type: "order", tokens: [] };
    case "match":
      return { type: "match", pairs: {} };
    case "dialogue":
      return { type: "dialogue", values: e.lines.map(() => "") };
    case "handwriting":
      return { type: "handwriting", score: null, passed: false };
  }
}

/** True when the learner has given something to validate. */
export function isAnswered(e: Exercise, a: AnswerValue): boolean {
  switch (a.type) {
    case "choice":
      return a.value !== null;
    case "text":
      return a.value.trim().length > 0;
    case "fill":
      return a.values.some((v) => v.trim());
    case "order":
      return e.type === "order" && a.tokens.length === e.tokens.length;
    case "match":
      return e.type === "match" && Object.keys(a.pairs).length === e.pairs.length;
    case "dialogue":
      return a.values.some((v) => v.trim());
    case "handwriting":
      return a.score !== null;
  }
}

export function evaluate(e: Exercise, a: AnswerValue, dictionary: ReadingDictionary = []): Evaluation {
  const expected = canonicalAnswer(e.correction.acceptedAnswers[0]);
  const base = { expected, hints: [] as HintCode[], parts: [] as PartResult[] };

  if (e.type === "choice" && a.type === "choice") {
    const ok = a.value !== null && e.correction.acceptedAnswers.includes(a.value);
    return { ...base, status: ok ? "correct" : "incorrect", summary: a.value ?? "" };
  }

  if (e.type === "text" && a.type === "text") {
    const accepted =
      e.answerKind === "japanese"
        ? [...e.correction.acceptedAnswers, ...widenJapaneseAnswers(e.correction.acceptedAnswers, e.prompt)]
        : e.correction.acceptedAnswers;
    const r = checkText(a.value, accepted, e.answerKind, { open: e.open, dictionary, acceptDigits: e.acceptDigits });
    return {
      ...base,
      status: r.status,
      hints: r.hints,
      // For open answers the closest accepted answer is a better model than the first one.
      expected: r.status !== "correct" && r.matched && !r.matched.includes("*") ? r.matched : expected,
      summary: a.value,
    };
  }

  if (e.type === "fill" && a.type === "fill") {
    const hints = new Set<HintCode>();
    const parts = e.blanks.map((b, i): PartResult => {
      const given = a.values[i] ?? "";
      let status: AnswerStatus;
      if (b.choices) status = b.accepted.includes(given) ? "correct" : "incorrect";
      else {
        const r = checkText(given, b.accepted, kindOf(b.accepted[0]), { dictionary });
        r.hints.forEach((h) => hints.add(h));
        status = r.status;
      }
      return { label: `Trou ${i + 1}`, status, given, expected: canonicalAnswer(b.accepted[0]) };
    });
    return { ...base, status: combine(parts), parts, hints: [...hints], summary: a.values.join(" / ") };
  }

  if (e.type === "order" && a.type === "order") {
    const given = a.tokens.join(" ");
    const ok = [e.tokens, ...e.alternatives].some((t) => t.join(" ") === given);
    return { ...base, expected: e.tokens.join(" "), status: ok ? "correct" : "incorrect", summary: given };
  }

  if (e.type === "match" && a.type === "match") {
    const parts = e.pairs.map((p): PartResult => ({
      label: p.left,
      given: a.pairs[p.left] ?? "",
      expected: p.right,
      status: a.pairs[p.left] === p.right ? "correct" : "incorrect",
    }));
    return {
      ...base,
      expected: e.pairs.map((p) => `${p.left} → ${p.right}`).join(" ; "),
      status: combine(parts),
      parts,
      summary: parts.map((p) => `${p.label} → ${p.given}`).join(" ; "),
    };
  }

  if (e.type === "dialogue" && a.type === "dialogue") {
    const hints = new Set<HintCode>();
    const parts: PartResult[] = [];
    e.lines.forEach((l, i) => {
      if (!("accepted" in l)) return;
      const given = a.values[i] ?? "";
      const question = e.lines
        .slice(0, i)
        .reverse()
        .find((q) => !("accepted" in q));
      const prompt = question && "japanese" in question ? question.japanese : undefined;
      const r = checkText(given, [...l.accepted, ...widenJapaneseAnswers(l.accepted, prompt)], "japanese", { dictionary });
      r.hints.forEach((h) => hints.add(h));
      parts.push({ label: `${l.speaker} : ${l.cue}`, status: r.status, given, expected: canonicalAnswer(l.accepted[0]) });
    });
    return { ...base, status: combine(parts), parts, hints: [...hints], summary: parts.map((p) => p.given).join(" / ") };
  }

  if (e.type === "handwriting" && a.type === "handwriting") {
    return { ...base, status: a.passed ? "correct" : "incorrect", summary: a.score === null ? "" : `score ${a.score}/100` };
  }

  throw new Error(`Réponse de type ${a.type} pour un exercice de type ${e.type}`);
}
