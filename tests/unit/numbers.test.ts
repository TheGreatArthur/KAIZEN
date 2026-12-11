import { describe, expect, it } from "vitest";
import { expandPattern } from "@/lib/corrections/patterns";
import { dateReading, monthReading, numberReading, priceReading, timeReading, tsuCounter } from "@/lib/japanese/numbers";

const first = (p: string) => expandPattern(p)[0];

describe("numbers", () => {
  it.each([
    [4, "よん"],
    [17, "じゅうなな"],
    [300, "さんびゃく"],
    [601, "ろっぴゃくいち"],
    [3000, "さんぜん"],
    [8000, "はっせん"],
    [10000, "いちまん"],
    [36800, "さんまんろくせんはっぴゃく"],
  ])("%i", (n, reading) => {
    expect(expandPattern(numberReading(n))).toContain(reading);
  });

  it("prices, times, months and dates", () => {
    expect(first(priceReading(1200))).toBe("せんにひゃくえん");
    expect(expandPattern(timeReading(9, 30))).toContain("くじはん");
    expect(expandPattern(monthReading(7))).toEqual(expect.arrayContaining(["しちがつ", "なながつ"]));
    expect(expandPattern(dateReading(5, 5))).toContain("ごがついつか");
    expect(expandPattern(tsuCounter(3))).toContain("みっつ");
  });
});
