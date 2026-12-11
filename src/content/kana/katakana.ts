import type { Character } from "@/types/kana";
import { buildCharacters, type KanaRowDef } from "./build";

/** Stroke counts as defined by the KanjiVG files in /public/kanjivg. */
const STROKES: Record<string, number> = {
  ア: 2, イ: 2, ウ: 3, エ: 3, オ: 3,
  カ: 2, キ: 3, ク: 2, ケ: 3, コ: 2,
  サ: 3, シ: 3, ス: 2, セ: 2, ソ: 2,
  タ: 3, チ: 3, ツ: 3, テ: 3, ト: 2,
  ナ: 2, ニ: 2, ヌ: 2, ネ: 4, ノ: 1,
  ハ: 2, ヒ: 2, フ: 1, ヘ: 1, ホ: 4,
  マ: 2, ミ: 3, ム: 2, メ: 2, モ: 3,
  ヤ: 2, ユ: 2, ヨ: 3,
  ラ: 2, リ: 2, ル: 2, レ: 1, ロ: 3,
  ワ: 2, ヲ: 3, ン: 2,
  ガ: 4, ギ: 5, グ: 4, ゲ: 5, ゴ: 4,
  ザ: 5, ジ: 5, ズ: 4, ゼ: 4, ゾ: 4,
  ダ: 5, ヂ: 5, ヅ: 5, デ: 5, ド: 4,
  バ: 4, ビ: 4, ブ: 3, ベ: 3, ボ: 6,
  パ: 3, ピ: 3, プ: 2, ペ: 2, ポ: 5,
  ヴ: 5,
  ァ: 2, ィ: 2, ゥ: 3, ェ: 3, ォ: 3,
  ャ: 2, ュ: 2, ョ: 3, ッ: 3, ー: 1,
};

const ROWS: KanaRowDef[] = [
  { row: "a", group: "main", cells: [["ア", ["a"]], ["イ", ["i"]], ["ウ", ["u"]], ["エ", ["e"]], ["オ", ["o"]]] },
  { row: "ka", group: "main", cells: [["カ", ["ka"]], ["キ", ["ki"]], ["ク", ["ku"]], ["ケ", ["ke"]], ["コ", ["ko"]]] },
  { row: "sa", group: "main", cells: [["サ", ["sa"]], ["シ", ["shi", "si"], undefined, "Ne pas confondre シ (shi) et ツ (tsu)."], ["ス", ["su"]], ["セ", ["se"]], ["ソ", ["so"], undefined, "Ne pas confondre ソ (so) et ン (n)."]] },
  { row: "ta", group: "main", cells: [["タ", ["ta"]], ["チ", ["chi", "ti"]], ["ツ", ["tsu", "tu"]], ["テ", ["te"]], ["ト", ["to"]]] },
  { row: "na", group: "main", cells: [["ナ", ["na"]], ["ニ", ["ni"]], ["ヌ", ["nu"]], ["ネ", ["ne"]], ["ノ", ["no"]]] },
  { row: "ha", group: "main", cells: [["ハ", ["ha"]], ["ヒ", ["hi"]], ["フ", ["fu", "hu"]], ["ヘ", ["he"]], ["ホ", ["ho"]]] },
  { row: "ma", group: "main", cells: [["マ", ["ma"]], ["ミ", ["mi"]], ["ム", ["mu"]], ["メ", ["me"]], ["モ", ["mo"]]] },
  { row: "ya", group: "main", cells: [["ヤ", ["ya"]], null, ["ユ", ["yu"]], null, ["ヨ", ["yo"]]] },
  { row: "ra", group: "main", cells: [["ラ", ["ra"]], ["リ", ["ri"]], ["ル", ["ru"]], ["レ", ["re"]], ["ロ", ["ro"]]] },
  { row: "wa", group: "main", cells: [["ワ", ["wa"]], null, null, null, ["ヲ", ["wo", "o"], undefined, "Très rare en katakana."], ["ン", ["n", "nn"]]] },
  { row: "ga", group: "dakuten", cells: [["ガ", ["ga"]], ["ギ", ["gi"]], ["グ", ["gu"]], ["ゲ", ["ge"]], ["ゴ", ["go"]]] },
  { row: "za", group: "dakuten", cells: [["ザ", ["za"]], ["ジ", ["ji", "zi"]], ["ズ", ["zu"]], ["ゼ", ["ze"]], ["ゾ", ["zo"]]] },
  { row: "da", group: "dakuten", cells: [["ダ", ["da"]], ["ヂ", ["ji", "di"], "di"], ["ヅ", ["zu", "du"], "du"], ["デ", ["de"]], ["ド", ["do"]]] },
  { row: "ba", group: "dakuten", cells: [["バ", ["ba"]], ["ビ", ["bi"]], ["ブ", ["bu"]], ["ベ", ["be"]], ["ボ", ["bo"]]] },
  { row: "pa", group: "dakuten", cells: [["パ", ["pa"]], ["ピ", ["pi"]], ["プ", ["pu"]], ["ペ", ["pe"]], ["ポ", ["po"]]] },
  { row: "kya", group: "combination", cells: [["キャ", ["kya"]], ["キュ", ["kyu"]], ["キョ", ["kyo"]]] },
  { row: "sha", group: "combination", cells: [["シャ", ["sha", "sya"]], ["シュ", ["shu", "syu"]], ["ショ", ["sho", "syo"]]] },
  { row: "cha", group: "combination", cells: [["チャ", ["cha", "tya", "cya"]], ["チュ", ["chu", "tyu", "cyu"]], ["チョ", ["cho", "tyo", "cyo"]]] },
  { row: "nya", group: "combination", cells: [["ニャ", ["nya"]], ["ニュ", ["nyu"]], ["ニョ", ["nyo"]]] },
  { row: "hya", group: "combination", cells: [["ヒャ", ["hya"]], ["ヒュ", ["hyu"]], ["ヒョ", ["hyo"]]] },
  { row: "mya", group: "combination", cells: [["ミャ", ["mya"]], ["ミュ", ["myu"]], ["ミョ", ["myo"]]] },
  { row: "rya", group: "combination", cells: [["リャ", ["rya"]], ["リュ", ["ryu"]], ["リョ", ["ryo"]]] },
  { row: "gya", group: "combination", cells: [["ギャ", ["gya"]], ["ギュ", ["gyu"]], ["ギョ", ["gyo"]]] },
  { row: "ja", group: "combination", cells: [["ジャ", ["ja", "zya", "jya"]], ["ジュ", ["ju", "zyu", "jyu"]], ["ジョ", ["jo", "zyo", "jyo"]]] },
  { row: "bya", group: "combination", cells: [["ビャ", ["bya"]], ["ビュ", ["byu"]], ["ビョ", ["byo"]]] },
  { row: "pya", group: "combination", cells: [["ピャ", ["pya"]], ["ピュ", ["pyu"]], ["ピョ", ["pyo"]]] },
  // Combinations used to transcribe foreign words
  { row: "fa", group: "extended", cells: [["ファ", ["fa"]], ["フィ", ["fi"]], null, ["フェ", ["fe"]], ["フォ", ["fo"]]] },
  { row: "wi", group: "extended", cells: [null, ["ウィ", ["wi"]], null, ["ウェ", ["we"]], ["ウォ", ["wo"], "wo-ext"]] },
  { row: "ti", group: "extended", cells: [null, ["ティ", ["ti"], "ti-ext"], ["トゥ", ["tu"], "tu-ext"], null, null] },
  { row: "di", group: "extended", cells: [null, ["ディ", ["di"], "di-ext"], ["ドゥ", ["du"], "du-ext"], null, null] },
  { row: "she", group: "extended", cells: [null, null, null, ["シェ", ["she"]], null] },
  { row: "je", group: "extended", cells: [null, null, null, ["ジェ", ["je"]], null] },
  { row: "che", group: "extended", cells: [null, null, null, ["チェ", ["che"]], null] },
  { row: "va", group: "extended", cells: [["ヴァ", ["va"]], ["ヴィ", ["vi"]], ["ヴ", ["vu"]], ["ヴェ", ["ve"]], ["ヴォ", ["vo"]]] },
  { row: "small", group: "small", cells: [
    ["ッ", ["(double consonne)"], "small-tsu", "Petit ッ : double la consonne suivante (ベッド = beddo)."],
    ["ー", ["(voyelle longue)"], "long", "Allonge la voyelle précédente (コーヒー = kōhī)."],
  ] },
];

export const KATAKANA: Character[] = buildCharacters("katakana", ROWS, STROKES);
