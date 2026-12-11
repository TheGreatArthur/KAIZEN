import { describe, expect, it } from "vitest";
import { dueItems, isDue, parseReviewKey, reviewKey, scheduleReview } from "@/features/review/srs";

const day = (d: number) => new Date(Date.UTC(2026, 0, d, 12));

describe("spaced repetition", () => {
  it("moves up one box on success and back to 0 on failure", () => {
    let item = scheduleReview(undefined, true, day(1));
    expect(item.box).toBe(1);
    item = scheduleReview(item, true, day(2));
    expect(item.box).toBe(2);
    item = scheduleReview(item, false, day(5));
    expect(item.box).toBe(0);
    expect(item.lapses).toBe(1);
    expect(isDue(item, day(5))).toBe(true);
  });

  it("is deterministic and due after the box interval", () => {
    const a = scheduleReview(undefined, true, day(1));
    expect(scheduleReview(undefined, true, day(1))).toEqual(a);
    expect(isDue(a, day(1))).toBe(false);
    expect(isDue(a, day(3))).toBe(true);
  });

  it("sorts due items by box then date", () => {
    const review = {
      [reviewKey("exercise", "a")]: { box: 2, due: day(1).toISOString(), lastAt: day(1).toISOString(), lapses: 0 },
      [reviewKey("kana", "hira-a")]: { box: 0, due: day(2).toISOString(), lastAt: day(1).toISOString(), lapses: 1 },
      [reviewKey("exercise", "later")]: { box: 1, due: day(30).toISOString(), lastAt: day(1).toISOString(), lapses: 0 },
    };
    expect(dueItems(review, day(10)).map(([k]) => k)).toEqual(["kana:hira-a", "exercise:a"]);
    expect(parseReviewKey("kana:hira-a")).toEqual({ kind: "kana", id: "hira-a" });
  });
});
