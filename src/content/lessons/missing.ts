import type { LessonModuleInput } from "../helpers";
import { pdf } from "../helpers";

/**
 * Lessons 11–20 are announced by the PDF summary (pp. 4–6) but absent from the file.
 * Only their titles and notions are known: no content is invented for them.
 */
const MISSING: [number, string, string, string][] = [
  [11, "Révision des leçons 6 à 10", "六課から十課までの復習", "Adjectifs au passé ; révision des leçons 6 à 10."],
  [
    12,
    "Présence d'objets et de personnes",
    "本があります 山田さんが居ます",
    "Il y a… (〜がいます／あります) ; où se trouve… ? (はどこですか／どこにありますか).",
  ],
  [13, "Endroit, localisation", "テーブルの上に眼鏡があります", "Dessus, dessous, devant, etc. (上、下、前、後ろ…)."],
  [14, "Verbes de mouvement", "明日、京都へ新幹線で行きます", "Moyens de transport."],
  [15, "Révision des leçons 12 à 14", "十二課から十四課までの復習", "Trouver un rayon dans un grand magasin ; révision des leçons 12 à 14."],
  [16, "Verbes de la vie quotidienne 2", "ルブルトンさんは時々映画を見ます", "Présent 2 ; gérondif (ながら) ; adverbes de fréquence."],
  [17, "Verbes au passé", "週末に何をしましたか", "Passé des verbes ; suggestion (〜ませんか) ; particules."],
  [18, "Verbes et particules", "昨日、デュポンさんは岩井さんに会いました", "Verbes avec complément d'objet indirect et leurs particules."],
  [19, "Pronoms négatifs", "週末は何処へも行きませんでした", "Ne… rien, ne… nulle part (なにも…ない、どこも…ない)."],
  [20, "Révision des leçons 16 à 19", "十六課から十九課までの復習", "Révision des leçons 16 à 19 ; conjonctions de coordination."],
];

export const missingLessons: LessonModuleInput[] = MISSING.map(([n, title, japaneseTitle, notions]) => ({
  lesson: {
    id: `lecon-${String(n).padStart(2, "0")}`,
    order: n + 1,
    number: n,
    title,
    japaneseTitle,
    description: notions,
    status: "missing",
    objectives: [],
    prerequisiteIds: [],
    sections: [],
    vocabularyIds: [],
    exerciseIds: [],
    examId: null,
    source: pdf([4, 5, 6], undefined, "Titre et notions connus par le sommaire uniquement"),
  },
  vocabulary: [],
  concepts: [],
  exercises: [],
  exam: null,
}));
