import type { Character, CharacterGroup, CharacterGroupInfo, CharacterRow, KanaScript } from "@/types/kana";
import { HIRAGANA } from "./hiragana";
import { KATAKANA } from "./katakana";

export { HIRAGANA } from "./hiragana";
export { KATAKANA } from "./katakana";

export const CHARACTERS: Record<KanaScript, Character[]> = {
  hiragana: HIRAGANA,
  katakana: KATAKANA,
};

const GROUP_ORDER: CharacterGroup[] = ["main", "dakuten", "combination", "extended", "small"];

export function charactersOf(script: KanaScript): Character[] {
  return CHARACTERS[script];
}

export function findCharacter(id: string): Character | undefined {
  return HIRAGANA.find((c) => c.id === id) ?? KATAKANA.find((c) => c.id === id);
}

/** Groups and rows in display order, used by the selectors and the kana tables. */
export function groupsOf(script: KanaScript): CharacterGroupInfo[] {
  const chars = CHARACTERS[script];
  return GROUP_ORDER.map((group) => {
    const rows = new Map<string, CharacterRow>();
    for (const c of chars.filter((ch) => ch.group === group)) {
      let row = rows.get(c.row);
      if (!row) {
        row = { id: c.row, label: c.char, group, slots: 0, characters: [] };
        rows.set(c.row, row);
      }
      row.characters.push(c);
      row.slots = Math.max(row.slots, c.slot + 1);
      if (c.slot === 0) row.label = c.char;
    }
    return { id: group, rows: [...rows.values()] };
  }).filter((g) => g.rows.length > 0);
}
