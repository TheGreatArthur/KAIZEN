/** Writing systems covered by the kana module. */
export type KanaScript = "hiragana" | "katakana";

/**
 * Selection blocks of the kana module.
 * - main: the 46 basic kana
 * - dakuten: dakuten and handakuten
 * - combination: yōon (きゃ, キャ…)
 * - extended: katakana combinations used for loanwords (ファ, ティ…)
 * - small: small kana and the long-vowel mark, studied for writing and words only
 */
export type CharacterGroup = "main" | "dakuten" | "combination" | "extended" | "small";

export interface Character {
  /** Stable identifier, e.g. `hira-ka`, `kata-ka`. */
  id: string;
  script: KanaScript;
  char: string;
  /** Accepted Hepburn romanizations; the first one is the canonical answer. */
  romaji: string[];
  /** Column of the selector (consonant row, e.g. `ka`). */
  row: string;
  group: CharacterGroup;
  /** Vertical slot within its row (0 = a … 4 = o, 5 = extra), keeps the gaps of the や and わ rows. */
  slot: number;
  strokeCount: number;
  /** KanjiVG files composing the glyph, relative to `/public`. */
  svgPath: string[];
  /** False for characters without a standalone reading (っ, ッ, ー): writing practice only. */
  quizzable: boolean;
  /** Short note shown in the kana table (reading particularities). */
  note?: string;
}

export interface CharacterRow {
  id: string;
  label: string;
  group: CharacterGroup;
  slots: number;
  characters: Character[];
}

export interface CharacterGroupInfo {
  id: CharacterGroup;
  rows: CharacterRow[];
}
