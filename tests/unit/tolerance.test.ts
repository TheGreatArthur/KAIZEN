import { describe, expect, it } from "vitest";
import { getExercise, READING_DICTIONARY } from "@/content";
import { evaluate } from "@/features/exercises/evaluate";
import { widenJapaneseAnswers } from "@/lib/corrections/tolerance";

const text = (id: string, value: string) => evaluate(getExercise(id)!, { type: "text", value }, READING_DICTIONARY).status;

describe("natural answer variants", () => {
  it.each([
    ["l04-ex-read-3", "しちじです"],
    ["l04-ex-read-3", "いま、ななじです。"],
    ["l04-ex-read-3", "shichiji desu"],
    ["l04-ex-exam-now", "しちじにじゅっぷん"],
    ["l04-ex-exam-now", "いまは しちじ にじゅっぷんです"],
    ["l06-ex-2-1", "はちじじゅっぷんです"],
    ["l06-ex-2-1", "はちじじゅっぷんに"],
    ["l06-ex-5-1-1-answer", "マルタンさんは ろくじに おきます"],
    ["l05-ex-5-1-ashita", "どようび"],
    ["l03-ex-num-1", "ななです"],
    ["l04-ex-2-1-1", "il est 3h"],
    ["l04-ex-2-1-1", "15 h 00"],
    ["l04-ex-2-1-1", "03:00"],
  ])("%s accepts %s", (id, value) => expect(text(id, value)).toBe("correct"));

  it.each([
    // In a translation the copula is what is graded.
    ["l02-ex-past-affirmative", "かんごし"],
    ["l01-ex-tr-fr-ja-1", "にほんじん"],
    // The time must still be the right one.
    ["l04-ex-read-3", "はちじです"],
    ["l06-ex-2-1", "はちじです"],
    // Digits are refused when the exercise is about reading digits.
    ["l04-ex-read-3", "7じ"],
  ])("%s still rejects %s", (id, value) => expect(text(id, value)).toBe("incorrect"));

  it("never adds the demonstrative of the question", () => {
    const extra = widenJapaneseAnswers(["それは(、)スーツです"], "これは、なんですか。");
    expect(extra).not.toContain("これはスーツです");
    expect(extra).toContain("それはスーツ");
  });

  it("answers あなた with わたし", () => {
    expect(widenJapaneseAnswers(["*さいです"], "あなたは、なんさいですか。")).toContain("わたしは*さいです");
  });
});
