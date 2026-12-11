import { describe, expect, it } from "vitest";
import { evaluate, emptyAnswer, isAnswered } from "@/features/exercises/evaluate";
import { exerciseSchema } from "@/schemas/content";
import type { Exercise } from "@/types/content";

const base = { lessonId: "lecon-01", instruction: "x", conceptIds: ["c"], difficulty: 1, source: { origin: "supplementary" } };
const make = (e: Record<string, unknown>): Exercise => exerciseSchema.parse({ ...base, ...e });

describe("evaluate", () => {
  it("choice", () => {
    const e = make({ id: "a", type: "choice", choices: ["x", "y"], correction: { acceptedAnswers: ["y"], explanation: "e" } });
    expect(isAnswered(e, emptyAnswer(e))).toBe(false);
    expect(evaluate(e, { type: "choice", value: "y" }).status).toBe("correct");
    expect(evaluate(e, { type: "choice", value: "x" }).status).toBe("incorrect");
  });

  it("text with open answer", () => {
    const e = make({ id: "b", type: "text", answerKind: "french", open: true, correction: { acceptedAnswers: ["je suis français(e)"], explanation: "e" } });
    expect(evaluate(e, { type: "text", value: "Je suis française" }).status).toBe("correct");
    expect(evaluate(e, { type: "text", value: "je viens de France" }).status).toBe("unrecognized");
  });

  it("fill blanks: all must be right", () => {
    const e = make({
      id: "c",
      type: "fill",
      template: "わたし{{0}}がくせい{{1}}",
      blanks: [{ accepted: ["は"], choices: ["は", "が"] }, { accepted: ["です"] }],
      correction: { acceptedAnswers: ["は / です"], explanation: "e" },
    });
    expect(evaluate(e, { type: "fill", values: ["は", "desu"] }).status).toBe("correct");
    const r = evaluate(e, { type: "fill", values: ["が", "です"] });
    expect(r.status).toBe("incorrect");
    expect(r.parts.map((p) => p.status)).toEqual(["incorrect", "correct"]);
  });

  it("order with alternative orders", () => {
    const e = make({
      id: "d",
      type: "order",
      tokens: ["わたしは", "がくせい", "です"],
      alternatives: [["がくせい", "です", "わたしは"]],
      correction: { acceptedAnswers: ["わたしはがくせいです"], explanation: "e" },
    });
    expect(isAnswered(e, { type: "order", tokens: ["です"] })).toBe(false);
    expect(evaluate(e, { type: "order", tokens: ["わたしは", "がくせい", "です"] }).status).toBe("correct");
    expect(evaluate(e, { type: "order", tokens: ["がくせい", "です", "わたしは"] }).status).toBe("correct");
    expect(evaluate(e, { type: "order", tokens: ["です", "がくせい", "わたしは"] }).status).toBe("incorrect");
  });

  it("match", () => {
    const e = make({
      id: "f",
      type: "match",
      pairs: [
        { left: "いぬ", right: "chien" },
        { left: "ねこ", right: "chat" },
      ],
      correction: { acceptedAnswers: ["-"], explanation: "e" },
    });
    expect(evaluate(e, { type: "match", pairs: { いぬ: "chien", ねこ: "chat" } }).status).toBe("correct");
    expect(evaluate(e, { type: "match", pairs: { いぬ: "chat", ねこ: "chien" } }).status).toBe("incorrect");
  });

  it("dialogue checks only the lines to produce", () => {
    const e = make({
      id: "g",
      type: "dialogue",
      lines: [
        { speaker: "A", japanese: "これは なんですか。" },
        { speaker: "B", cue: "C'est un livre.", accepted: ["それは(、)ほんです"] },
      ],
      correction: { acceptedAnswers: ["それはほんです"], explanation: "e" },
    });
    expect(evaluate(e, { type: "dialogue", values: ["", "sore wa hon desu"] }).status).toBe("correct");
    expect(evaluate(e, { type: "dialogue", values: ["", "これはほんです"] }).status).toBe("incorrect");
  });

  it("handwriting uses the approximate pass flag", () => {
    const e = make({ id: "h", type: "handwriting", characterId: "hira-a", correction: { acceptedAnswers: ["あ"], explanation: "e" } });
    expect(isAnswered(e, emptyAnswer(e))).toBe(false);
    expect(evaluate(e, { type: "handwriting", score: 80, passed: true }).status).toBe("correct");
  });
});
