/**
 * Deterministic kana utilities: script conversion and romaji ↔ hiragana transliteration
 * (modified Hepburn plus the common Kunrei/Wāpuro variants learners type).
 */

const KATA_START = 0x30a1;
const KATA_END = 0x30f6;
const OFFSET = 0x60;

export function katakanaToHiragana(text: string): string {
  let out = "";
  for (const ch of text) {
    const cp = ch.codePointAt(0)!;
    out += cp >= KATA_START && cp <= KATA_END ? String.fromCodePoint(cp - OFFSET) : ch;
  }
  return out;
}

export function hiraganaToKatakana(text: string): string {
  let out = "";
  for (const ch of text) {
    const cp = ch.codePointAt(0)!;
    out += cp >= KATA_START - OFFSET && cp <= KATA_END - OFFSET ? String.fromCodePoint(cp + OFFSET) : ch;
  }
  return out;
}

export function isKana(ch: string): boolean {
  return /[ぁ-ゖァ-ヺー]/u.test(ch);
}

export function hasKanji(text: string): boolean {
  return /[㐀-鿿]/u.test(text);
}

export function hasLatin(text: string): boolean {
  return /[a-zâêîôûāēīōū]/iu.test(text);
}

/* ------------------------------------------------------------------ */
/* romaji → hiragana                                                   */
/* ------------------------------------------------------------------ */

const ROMAJI: Record<string, string> = {
  a: "あ",
  i: "い",
  u: "う",
  e: "え",
  o: "お",
  ka: "か",
  ki: "き",
  ku: "く",
  ke: "け",
  ko: "こ",
  sa: "さ",
  shi: "し",
  si: "し",
  su: "す",
  se: "せ",
  so: "そ",
  ta: "た",
  chi: "ち",
  ti: "ち",
  tsu: "つ",
  tu: "つ",
  te: "て",
  to: "と",
  na: "な",
  ni: "に",
  nu: "ぬ",
  ne: "ね",
  no: "の",
  ha: "は",
  hi: "ひ",
  fu: "ふ",
  hu: "ふ",
  he: "へ",
  ho: "ほ",
  ma: "ま",
  mi: "み",
  mu: "む",
  me: "め",
  mo: "も",
  ya: "や",
  yu: "ゆ",
  yo: "よ",
  ra: "ら",
  ri: "り",
  ru: "る",
  re: "れ",
  ro: "ろ",
  la: "ら",
  li: "り",
  lu: "る",
  le: "れ",
  lo: "ろ",
  wa: "わ",
  wo: "を",
  nn: "ん",
  ga: "が",
  gi: "ぎ",
  gu: "ぐ",
  ge: "げ",
  go: "ご",
  za: "ざ",
  ji: "じ",
  zi: "じ",
  zu: "ず",
  ze: "ぜ",
  zo: "ぞ",
  da: "だ",
  di: "ぢ",
  du: "づ",
  de: "で",
  do: "ど",
  ba: "ば",
  bi: "び",
  bu: "ぶ",
  be: "べ",
  bo: "ぼ",
  pa: "ぱ",
  pi: "ぴ",
  pu: "ぷ",
  pe: "ぺ",
  po: "ぽ",
  kya: "きゃ",
  kyu: "きゅ",
  kyo: "きょ",
  sha: "しゃ",
  shu: "しゅ",
  sho: "しょ",
  sya: "しゃ",
  syu: "しゅ",
  syo: "しょ",
  she: "しぇ",
  cha: "ちゃ",
  chu: "ちゅ",
  cho: "ちょ",
  tya: "ちゃ",
  tyu: "ちゅ",
  tyo: "ちょ",
  cya: "ちゃ",
  cyu: "ちゅ",
  cyo: "ちょ",
  che: "ちぇ",
  nya: "にゃ",
  nyu: "にゅ",
  nyo: "にょ",
  hya: "ひゃ",
  hyu: "ひゅ",
  hyo: "ひょ",
  mya: "みゃ",
  myu: "みゅ",
  myo: "みょ",
  rya: "りゃ",
  ryu: "りゅ",
  ryo: "りょ",
  gya: "ぎゃ",
  gyu: "ぎゅ",
  gyo: "ぎょ",
  ja: "じゃ",
  ju: "じゅ",
  jo: "じょ",
  jya: "じゃ",
  jyu: "じゅ",
  jyo: "じょ",
  zya: "じゃ",
  zyu: "じゅ",
  zyo: "じょ",
  je: "じぇ",
  bya: "びゃ",
  byu: "びゅ",
  byo: "びょ",
  pya: "ぴゃ",
  pyu: "ぴゅ",
  pyo: "ぴょ",
  fa: "ふぁ",
  fi: "ふぃ",
  fe: "ふぇ",
  fo: "ふぉ",
  wi: "うぃ",
  we: "うぇ",
  va: "ゔぁ",
  vi: "ゔぃ",
  vu: "ゔ",
  ve: "ゔぇ",
  vo: "ゔぉ",
  xa: "ぁ",
  xi: "ぃ",
  xu: "ぅ",
  xe: "ぇ",
  xo: "ぉ",
  xya: "ゃ",
  xyu: "ゅ",
  xyo: "ょ",
  xtu: "っ",
  xtsu: "っ",
  "-": "ー",
};

const MAX_KEY = 4;
const VOWELS = new Set(["a", "i", "u", "e", "o"]);

/**
 * Converts a romaji string to hiragana. Characters that cannot be converted are kept,
 * so callers can detect a partial conversion with `hasLatin`.
 * Long vowels written with a macron or a circumflex must be expanded beforehand (see `expandLongVowels`).
 */
export function romajiToHiragana(input: string): string {
  const s = input.toLowerCase();
  let out = "";
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    // Geminate consonant: "kk" → っk (but "nn" is ん).
    if (c !== "n" && /[bcdfghjklmpqrstvwxyz]/.test(c) && s[i + 1] === c) {
      out += "っ";
      i++;
      continue;
    }
    // "tch" → っch
    if (c === "t" && s.startsWith("ch", i + 1)) {
      out += "っ";
      i++;
      continue;
    }
    if (c === "n") {
      const next = s[i + 1];
      if (next === "'") {
        out += "ん";
        i += 2;
        continue;
      }
      if (next === "n") {
        // "nn" followed by a vowel/y: ん + n…; otherwise ん.
        const after = s[i + 2];
        out += "ん";
        i += after && (VOWELS.has(after) || after === "y") ? 1 : 2;
        continue;
      }
      if (!next || !(VOWELS.has(next) || next === "y")) {
        out += "ん";
        i++;
        continue;
      }
    }
    let matched = false;
    for (let len = MAX_KEY; len > 0; len--) {
      const chunk = s.slice(i, i + len);
      const kana = ROMAJI[chunk];
      if (kana) {
        out += kana;
        i += len;
        matched = true;
        break;
      }
    }
    if (!matched) {
      out += c;
      i++;
    }
  }
  return out;
}

const LONG_VOWEL_MARKS: Record<string, [string, string]> = {
  // [Hepburn spelling with u/i, spelling with a doubled vowel]
  ā: ["aa", "aa"],
  â: ["aa", "aa"],
  ī: ["ii", "ii"],
  î: ["ii", "ii"],
  ū: ["uu", "uu"],
  û: ["uu", "uu"],
  ē: ["ei", "ee"],
  ê: ["ei", "ee"],
  ō: ["ou", "oo"],
  ô: ["ou", "oo"],
};

/**
 * Expands long vowels written with a macron/circumflex into every possible kana spelling:
 * "kôen" → ["kouen", "kooen"] (こうえん / こおえん), "sensê" → ["sensei", "sensee"].
 * The ambiguity is real (とおり vs とうきょう), so both spellings are kept and compared.
 */
export function expandLongVowels(input: string): string[] {
  let results = [""];
  for (const ch of input.normalize("NFC")) {
    const options = LONG_VOWEL_MARKS[ch.toLowerCase()];
    if (!options) {
      results = results.map((r) => r + ch);
      continue;
    }
    const unique = [...new Set(options)];
    results = results.flatMap((r) => unique.map((o) => r + o));
    if (results.length > 64) results = results.slice(0, 64);
  }
  return results;
}

/* ------------------------------------------------------------------ */
/* hiragana → romaji (display)                                         */
/* ------------------------------------------------------------------ */

const KANA_TO_ROMAJI = new Map<string, string>();
for (const [romaji, kana] of Object.entries(ROMAJI)) {
  // First (Hepburn) spelling wins.
  if (!KANA_TO_ROMAJI.has(kana)) KANA_TO_ROMAJI.set(kana, romaji);
}
KANA_TO_ROMAJI.set("ん", "n");
KANA_TO_ROMAJI.set("を", "o");
KANA_TO_ROMAJI.set("ぢ", "ji");
KANA_TO_ROMAJI.set("づ", "zu");

/** Hepburn romanization of a kana string (katakana accepted). Used for display only. */
export function kanaToRomaji(text: string): string {
  const s = katakanaToHiragana(text);
  let out = "";
  let geminate = false;
  for (let i = 0; i < s.length; i++) {
    const two = s.slice(i, i + 2);
    const one = s[i];
    if (one === "っ") {
      geminate = true;
      continue;
    }
    if (one === "ー") {
      const last = out.match(/[aeiou]$/)?.[0];
      out += last ?? "-";
      continue;
    }
    let r = KANA_TO_ROMAJI.get(two);
    if (r) i++;
    else r = KANA_TO_ROMAJI.get(one) ?? one;
    if (geminate) {
      out += r.startsWith("ch") ? "t" : r[0];
      geminate = false;
    }
    if (one === "ん" && /^[aeiouy]/.test(KANA_TO_ROMAJI.get(s[i + 1]) ?? "")) r = "n'";
    out += r;
  }
  return out;
}
