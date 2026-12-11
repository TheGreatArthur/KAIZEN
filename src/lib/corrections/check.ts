import { expandPattern } from "./patterns";
import {
  enlargeSmallKana,
  normalizeFrench,
  particleInsensitive,
  type ReadingDictionary,
  shortenVowels,
  stripDakuten,
  toComparable,
} from "@/lib/japanese/normalize";
import { katakanaToHiragana } from "@/lib/japanese/kana";

export type AnswerStatus = "correct" | "incorrect" | "unrecognized";

export type HintCode = "particle" | "dakuten" | "small-kana" | "long-vowel" | "script";

export const HINT_TEXT: Record<HintCode, string> = {
  particle:
    "Vérifiez les particules : は (thème) se lit « wa », を (complément d'objet) se lit « o », へ (direction) se lit « e », mais elles s'écrivent は, を, へ.",
  dakuten: "Vérifiez les dakuten (゛) et handakuten (゜) : か/が, は/ば/ぱ… changent le son et le sens.",
  "small-kana": "Vérifiez les petits kana : っ (consonne double) et ゃ ゅ ょ s'écrivent en petit.",
  "long-vowel": "Vérifiez les voyelles longues : おう, えい, いい, ー… modifient le mot (おばさん ≠ おばあさん).",
  script: "La réponse attendue est en japonais (kana) : vous pouvez aussi la taper en romaji.",
};

export interface TextCheck {
  status: AnswerStatus;
  /** Accepted answer closest to the learner's answer (the canonical one when nothing matched). */
  matched?: string;
  hints: HintCode[];
}

export type TextKind = "japanese" | "romaji" | "french" | "free";

function wildcardRegex(text: string, relaxParticles: boolean): RegExp {
  let source = "";
  [...text].forEach((ch, index) => {
    if (ch === "*") source += ".+";
    else if (relaxParticles && ch === "を") source += "[をお]";
    else if (relaxParticles && index > 0 && ch === "は") source += "[はわ]";
    else if (relaxParticles && index > 0 && ch === "へ") source += "[へえ]";
    else source += ch.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  });
  return new RegExp(`^${source}$`, "u");
}

function japaneseVariants(patterns: string[], dictionary: ReadingDictionary): { raw: string; comparable: string }[] {
  return patterns.flatMap((p) =>
    expandPattern(p).flatMap((raw) =>
      // Patterns are authored in kana (or kanji listed in the dictionary); `*` survives normalization.
      // Digits in a pattern (「１５にち」) are read like the learner's digits.
      toComparable(raw.replaceAll("*", "＊"), dictionary, true).forms.map((f) => ({ raw, comparable: f.replaceAll("＊", "*") })),
    ),
  );
}

/** Levenshtein distance, used to pick the accepted answer closest to the learner's. */
export function distance(a: string, b: string): number {
  const x = [...a];
  const y = [...b];
  let prev = Array.from({ length: y.length + 1 }, (_, j) => j);
  for (let i = 1; i <= x.length; i++) {
    const cur = [i];
    for (let j = 1; j <= y.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[y.length];
}

function diagnose(input: string, expected: string): HintCode[] {
  const hints: HintCode[] = [];
  const same = (f: (s: string) => string) => f(input) === f(expected);
  if (same(particleInsensitive)) hints.push("particle");
  if (same(stripDakuten)) hints.push("dakuten");
  if (same(enlargeSmallKana)) hints.push("small-kana");
  if (same(shortenVowels)) hints.push("long-vowel");
  return [...new Set(hints)];
}

/**
 * Compares a typed answer with the accepted patterns.
 * Normalization ignores spacing, punctuation, character width, katakana/hiragana and romaji spelling,
 * but never particles (in kana), dakuten, small kana or long vowels: those are reported as hints.
 */
export function checkText(
  input: string,
  patterns: string[],
  kind: TextKind,
  options: { open?: boolean; dictionary?: ReadingDictionary; acceptDigits?: boolean } = {},
): TextCheck {
  const trimmed = input.trim();
  if (!trimmed) return { status: "incorrect", matched: expandPattern(patterns[0])[0], hints: [] };

  if (kind === "french" || kind === "free") {
    const answer = normalizeFrench(trimmed);
    const variants = patterns.flatMap(expandPattern);
    const hit = variants.find((v) => wildcardRegex(normalizeFrench(v), false).test(answer));
    if (hit) return { status: "correct", matched: hit, hints: [] };
    return { status: options.open ? "unrecognized" : "incorrect", matched: variants[0], hints: [] };
  }

  const { forms, fromRomaji } = toComparable(trimmed, options.dictionary, options.acceptDigits ?? true);
  const variants = japaneseVariants(patterns, options.dictionary ?? []);
  for (const v of variants) {
    const re = wildcardRegex(v.comparable, fromRomaji);
    if (forms.some((f) => re.test(f))) return { status: "correct", matched: v.raw, hints: [] };
  }

  // Not accepted: explain the most likely mistake, compared with the closest concrete variant.
  const concrete = variants.filter((v) => !v.comparable.includes("*"));
  const target =
    concrete.length > 0 ? concrete.reduce((best, v) => (distance(forms[0], v.comparable) < distance(forms[0], best.comparable) ? v : best)) : variants[0];
  const hints = new Set<HintCode>();
  for (const f of forms) {
    for (const h of diagnose(katakanaToHiragana(f), target.comparable)) {
      if (!(fromRomaji && h === "particle")) hints.add(h);
    }
  }
  return { status: options.open ? "unrecognized" : "incorrect", matched: target.raw, hints: [...hints] };
}
