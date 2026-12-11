/**
 * Japanese readings of numbers, prices, hours, dates and counters, with the sound changes
 * taught in the course (さんびゃく, ろっぴゃく, はっぴゃく, さんぜん, はっせん, じゅっぷん…).
 * Each function returns accepted readings as an answer pattern: `[a|b]` lists alternatives.
 */

const DIGITS = ["", "いち", "に", "さん", "[よん|し]", "ご", "ろく", "[なな|しち]", "はち", "[きゅう|く]"];
/** Digits used in front of a unit (no し/しち/く in compounds such as よんひゃく). */
const DIGITS_COMPOUND = ["", "いち", "に", "さん", "よん", "ご", "ろく", "なな", "はち", "きゅう"];

const HUNDREDS: Record<number, string> = {
  1: "ひゃく",
  2: "にひゃく",
  3: "さんびゃく",
  4: "よんひゃく",
  5: "ごひゃく",
  6: "ろっぴゃく",
  7: "ななひゃく",
  8: "はっぴゃく",
  9: "きゅうひゃく",
};

const THOUSANDS: Record<number, string> = {
  1: "せん",
  2: "にせん",
  3: "さんぜん",
  4: "よんせん",
  5: "ごせん",
  6: "ろくせん",
  7: "ななせん",
  8: "はっせん",
  9: "きゅうせん",
};

function tens(n: number): string {
  if (n === 0) return "";
  const t = Math.floor(n / 10);
  const u = n % 10;
  const tPart = t === 0 ? "" : t === 1 ? "じゅう" : `${DIGITS_COMPOUND[t]}じゅう`;
  return tPart + DIGITS[u];
}

function below10000(n: number, standalone: boolean): string {
  const th = Math.floor(n / 1000);
  const h = Math.floor((n % 1000) / 100);
  const rest = n % 100;
  // 1000 alone is せん, but 10 000 000 is いっせんまん: only needed above まん.
  const thPart = th === 0 ? "" : th === 1 && !standalone ? "いっせん" : THOUSANDS[th];
  return thPart + (h ? HUNDREDS[h] : "") + tens(rest);
}

/** Reading of an integer from 0 to 99 999 999, as an answer pattern. */
export function numberReading(n: number): string {
  if (!Number.isInteger(n) || n < 0 || n >= 100_000_000) throw new RangeError(`Nombre non géré : ${n}`);
  if (n === 0) return "[ゼロ|れい]";
  const man = Math.floor(n / 10_000);
  const rest = n % 10_000;
  const manPart = man === 0 ? "" : `${man === 1 ? "いち" : below10000(man, false)}まん`;
  return manPart + below10000(rest, true);
}

export function priceReading(yen: number, unit = "えん"): string {
  return `${numberReading(yen)}${unit}`;
}

/* ---------------------------- Hours ---------------------------- */

const HOURS: Record<number, string> = {
  1: "いちじ",
  2: "にじ",
  3: "さんじ",
  4: "よじ",
  5: "ごじ",
  6: "ろくじ",
  7: "[しちじ|ななじ]",
  8: "はちじ",
  9: "くじ",
  10: "じゅうじ",
  11: "じゅういちじ",
  12: "じゅうにじ",
};

const MINUTE_UNITS: Record<number, string> = {
  1: "いっぷん",
  2: "にふん",
  3: "さんぷん",
  4: "よんぷん",
  5: "ごふん",
  6: "ろっぷん",
  7: "ななふん",
  8: "[はっぷん|はちふん]",
  9: "きゅうふん",
  0: "[じゅっぷん|じっぷん]",
};

export function minutesReading(m: number): string {
  if (m < 1 || m > 59) throw new RangeError(`Minutes non gérées : ${m}`);
  const t = Math.floor(m / 10);
  const u = m % 10;
  if (u === 0) return `${t === 1 ? "" : DIGITS_COMPOUND[t]}[じゅっぷん|じっぷん]`;
  const tPart = t === 0 ? "" : t === 1 ? "じゅう" : `${DIGITS_COMPOUND[t]}じゅう`;
  return tPart + MINUTE_UNITS[u];
}

/**
 * Reading of a clock time (1–12 h). 30 minutes can be read はん or さんじゅっぷん.
 * `period` adds ごぜん / ごご in front.
 */
export function timeReading(hour: number, minutes = 0, period?: "am" | "pm"): string {
  const h = HOURS[hour];
  if (!h) throw new RangeError(`Heure non gérée : ${hour}`);
  const prefix = period === "am" ? "ごぜん" : period === "pm" ? "ごご" : "";
  if (minutes === 0) return prefix + h;
  if (minutes === 30) return `${prefix}${h}[はん|さんじゅっぷん|さんじっぷん]`;
  return prefix + h + minutesReading(minutes);
}

/* ---------------------------- Dates ---------------------------- */

const MONTHS: Record<number, string> = {
  1: "いちがつ",
  2: "にがつ",
  3: "さんがつ",
  4: "しがつ",
  5: "ごがつ",
  6: "ろくがつ",
  7: "[しちがつ|なながつ]",
  8: "はちがつ",
  9: "くがつ",
  10: "じゅうがつ",
  11: "じゅういちがつ",
  12: "じゅうにがつ",
};

export function monthReading(month: number): string {
  const m = MONTHS[month];
  if (!m) throw new RangeError(`Mois non géré : ${month}`);
  return m;
}

const SPECIAL_DAYS: Record<number, string> = {
  1: "ついたち",
  2: "ふつか",
  3: "みっか",
  4: "よっか",
  5: "いつか",
  6: "むいか",
  7: "なのか",
  8: "ようか",
  9: "ここのか",
  10: "とおか",
  14: "じゅうよっか",
  20: "はつか",
  24: "にじゅうよっか",
};

export function dayOfMonthReading(day: number): string {
  if (day < 1 || day > 31) throw new RangeError(`Jour non géré : ${day}`);
  if (SPECIAL_DAYS[day]) return SPECIAL_DAYS[day];
  const t = Math.floor(day / 10);
  const u = day % 10;
  const tPart = t === 1 ? "じゅう" : `${DIGITS_COMPOUND[t]}じゅう`;
  const uPart = u === 0 ? "" : u === 4 ? "よん" : u === 7 ? "[しち|なな]" : u === 9 ? "く" : DIGITS_COMPOUND[u];
  return `${tPart}${uPart}にち`;
}

export function dateReading(month: number, day: number): string {
  return monthReading(month) + dayOfMonthReading(day);
}

export const WEEKDAYS = ["にちようび", "げつようび", "かようび", "すいようび", "もくようび", "きんようび", "どようび"] as const;

export const WEEKDAY_FR = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"] as const;

/** Year in the Western calendar: 2026 → にせんにじゅうろくねん. */
export function yearReading(year: number): string {
  return `${numberReading(year)}ねん`;
}

/* --------------------------- Counters --------------------------- */

const TSU: Record<number, string> = {
  1: "ひとつ",
  2: "ふたつ",
  3: "みっつ",
  4: "よっつ",
  5: "いつつ",
  6: "むっつ",
  7: "ななつ",
  8: "やっつ",
  9: "ここのつ",
  10: "とお",
};

/** Native counter for objects (ひとつ … とお). */
export function tsuCounter(n: number): string {
  const r = TSU[n];
  if (!r) throw new RangeError(`Compteur non géré : ${n}`);
  return r;
}

/* ------------------- Digits typed inside answers ------------------- */

const COUNTER_READERS: [RegExp, (n: number) => string[]][] = [
  [/^(?:じ|時)/u, (n) => (HOURS[n] ? [HOURS[n]] : [])],
  [/^(?:ふん|ぷん|分)/u, (n) => (n >= 1 && n <= 59 ? [minutesReading(n)] : [])],
  [/^(?:がつ|月)/u, (n) => (MONTHS[n] ? [MONTHS[n]] : [])],
  [/^(?:にち|日)/u, (n) => (n >= 1 && n <= 31 ? [dayOfMonthReading(n), ...(n === 1 ? ["いちにち"] : [])] : [])],
];

/**
 * Replaces numbers written with digits by their readings, so 「ごぜん9じから」 or 「2,000えん」
 * compare equal to the kana spelling. Returns every reading variant (pattern alternatives expanded later).
 */
export function digitsToReadingPatterns(text: string): string {
  return text.replace(/(\d[\d,.\s]*\d|\d)(じ|時|ふん|ぷん|分|がつ|月|にち|日)?/gu, (match, digits: string, counter?: string) => {
    const n = Number(digits.replace(/[,.\s]/g, ""));
    if (!Number.isSafeInteger(n)) return match;
    if (counter) {
      const reader = COUNTER_READERS.find(([re]) => re.test(counter));
      const readings = reader?.[1](n) ?? [];
      if (readings.length) {
        return readings.length === 1 ? readings[0] : `[${readings.join("|")}]`;
      }
      return match;
    }
    return n < 100_000_000 ? numberReading(n) : match;
  });
}
