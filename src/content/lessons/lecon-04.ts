import { timeReading } from "@/lib/japanese/numbers";
import { type ExerciseDraft, forLesson, type LessonModuleInput, pdf, supp, tile, tiles } from "../helpers";

const L = "lecon-04";

type Time = [hour: number, minutes: number, period: "am" | "pm"];

const range = ([h1, m1, p1]: Time, [h2, m2, p2]: Time) => `${timeReading(h1, m1, p1)}から${timeReading(h2, m2, p2)}まで`;
const fmt = ([h, m, p]: Time) => `${p === "am" ? "A.M." : "P.M."} ${h}:${String(m).padStart(2, "0")}`;

/** PDF p24 exercise 6: opening hours. */
const PLACE_DRAWINGS: Record<string, string> = {
  ゆうびんきょく: "post-office",
  しごと: "briefcase",
  がっこう: "school",
  ひるやすみ: "bento",
  レストラン: "restaurant",
  デパート: "department-store",
  スーパー: "supermarket",
  びょういん: "hospital",
  きっさてん: "cafe",
  としょかん: "books",
  こうえん: "park",
};

const PLACES: [number, string, string, Time, Time, Time?, Time?][] = [
  [1, "ゆうびんきょく", "la poste", [9, 0, "am"], [5, 30, "pm"]],
  [2, "しごと", "le travail", [9, 0, "am"], [5, 30, "pm"]],
  [3, "がっこう", "l'école", [8, 45, "am"], [4, 20, "pm"]],
  [4, "ひるやすみ", "la pause-déjeuner", [11, 55, "am"], [12, 50, "pm"]],
  [5, "レストラン", "le restaurant", [11, 40, "am"], [3, 25, "pm"], [6, 10, "pm"], [11, 30, "pm"]],
  [6, "デパート", "le grand magasin", [8, 50, "am"], [7, 15, "pm"]],
  [7, "スーパー", "le supermarché", [8, 40, "am"], [8, 45, "pm"]],
  [8, "びょういん", "l'hôpital", [7, 5, "am"], [2, 10, "pm"], [4, 35, "pm"], [11, 25, "pm"]],
  [9, "きっさてん", "le café", [6, 55, "am"], [9, 40, "pm"]],
  [10, "としょかん", "la bibliothèque", [9, 15, "am"], [10, 35, "pm"]],
  [12, "こうえん", "le parc", [9, 0, "am"], [7, 30, "pm"]],
];

const hoursExercises: ExerciseDraft[] = PLACES.map(([n, place, fr, a, b, c, d]) => {
  const first = range(a, b);
  const answer = c && d ? `${first}[と|そして|]${range(c, d)}です` : `${first}です`;
  return {
    id: `l04-ex-6-${n}`,
    type: "text",
    answerKind: "japanese",
    open: false,
    instruction: `Horaires ${fr.replace(/^le /, "du ").replace(/^la /, "de la ").replace(/^l'/, "de l'")} : ${fmt(a)} ~ ${fmt(b)}${c && d ? ` et ${fmt(c)} ~ ${fmt(d)}` : ""}.`,
    prompt: `${place}は、なんじから なんじまでですか。`,
    illustration: tiles(
      `${fr} : ${fmt(a)} ~ ${fmt(b)}`,
      [tile(PLACE_DRAWINGS[place], place, undefined, { tag: `${fmt(a)} ~ ${fmt(b)}${c && d ? ` / ${fmt(c)} ~ ${fmt(d)}` : ""}` })],
      [24],
      "row",
    ),
    placeholder: "ごぜん…じから ごご…じまでです",
    correction: {
      acceptedAnswers: [answer],
      explanation:
        "ごぜん = matin (A.M.), ごご = après-midi (P.M.) ; から = de / depuis, まで = jusqu'à. 30 minutes se dit はん (et demie) ou さんじゅっぷん. Vous pouvez écrire les nombres en chiffres (9じ).",
      rule: "〜じから〜じまで = de … heures à … heures.",
    },
    conceptIds: ["l04-kara-made", "l04-time", "l04-gozen-gogo"],
    difficulty: c ? 3 : 2,
    source: pdf([24], "L4-6", `Item ${n}`),
    usage: "both",
  };
});

/** PDF p22 exercise 1: write the time in figures. */
const DIGIT_TIMES: [number, string, number][] = [
  [1, "さんじ", 3],
  [2, "じゅうじ", 10],
  [3, "ごじ", 5],
  [4, "よじ", 4],
  [5, "くじ", 9],
];

const figuresExercises: ExerciseDraft[] = DIGIT_TIMES.map(([n, kana, h]) => ({
  id: `l04-ex-2-1-${n}`,
  type: "text",
  answerKind: "free",
  open: false,
  instruction: "Écrivez l'heure en chiffres (ex. 8:00).",
  prompt: `いま、${kana}です。`,
  audio: `いま、${kana}です。`,
  correction: {
    acceptedAnswers: [`(il est )[${h}|${h + 12}${h < 10 ? `|0${h}` : ""}]( )[h|heure|heures|00|h( )00|heure( )00|heures( )00|]`],
    explanation: `${kana} = ${h} heures (ou ${h + 12} h).${h === 4 ? " Attention : 4 heures se dit よじ (pas よんじ)." : h === 9 ? " Attention : 9 heures se dit くじ (pas きゅうじ)." : ""}`,
  },
  conceptIds: ["l04-time"],
  difficulty: 1,
  source: pdf([22], "L4-2-ex1", `Item ${n}`),
  usage: "both",
}));

const READ_TIMES: [string, number, number][] = [
  ["l04-ex-read-1", 1, 15],
  ["l04-ex-read-2", 1, 40],
  ["l04-ex-read-3", 7, 0],
  ["l04-ex-read-4", 4, 0],
  ["l04-ex-read-5", 9, 10],
  ["l04-ex-read-6", 1, 5],
];

const readTimeExercises: ExerciseDraft[] = READ_TIMES.map(([id, h, m], i) => ({
  id,
  type: "text",
  answerKind: "japanese",
  open: false,
  acceptDigits: false,
  instruction: "Écrivez cette heure en hiragana (ou en romaji).",
  prompt: `${h}:${String(m).padStart(2, "0")}`,
  illustration: tiles(
    `Horloge : ${h} h ${String(m).padStart(2, "0")}`,
    [tile([], undefined, undefined, { clock: `${h}:${String(m).padStart(2, "0")}` })],
    [21],
    "row",
  ),
  correction: {
    acceptedAnswers: [timeReading(h, m)],
    explanation:
      m === 0
        ? `${h}:00 = ${timeReading(h, m).replace(/\[([^|]+)\|([^\]]+)\]/, "$1 ou $2")}.`
        : `Les minutes se lisent ふん ou ぷん selon le nombre : 5 → ごふん, 10 → じゅっぷん, 15 → じゅうごふん, 40 → よんじゅっぷん.`,
    rule: "4 h = よじ, 7 h = しちじ / ななじ, 9 h = くじ.",
  },
  conceptIds: ["l04-time"],
  difficulty: m === 0 ? 1 : 2,
  source:
    i === 4
      ? pdf([22], "L4-2-ex2", "Exemple « くじじゅっぷん » (les montres 1 à 5 sont illisibles)")
      : pdf([21], "L4-1", "Tableau des heures transformé en exercice"),
  usage: "both",
}));

const exercises = forLesson(L, [
  ...figuresExercises,
  ...readTimeExercises,
  ...hoursExercises,
  {
    id: "l04-ex-dialogue-fill",
    type: "fill",
    instruction: "Complétez le dialogue avec から ou まで.",
    template: "ぎんこうは、なんじ{{0}}ですか。／ごぜん９じ{{1}} ごご３じ{{2}}です。",
    blanks: [
      { accepted: ["まで"], choices: ["から", "まで"] },
      { accepted: ["から"], choices: ["から", "まで"] },
      { accepted: ["まで"], choices: ["から", "まで"] },
    ],
    correction: {
      acceptedAnswers: ["ぎんこうは、なんじまでですか。／ごぜん９じから ごご３じまでです。"],
      explanation: "から = depuis, à partir de ; まで = jusqu'à.",
    },
    conceptIds: ["l04-kara-made"],
    difficulty: 1,
    source: pdf([23], "L4-3", "Dialogue transformé en texte à trous"),
    usage: "both",
  },
  {
    id: "l04-ex-dialogue-onna",
    type: "dialogue",
    instruction: "Vous êtes « おんなの ひと » : répondez à l'homme.",
    lines: [
      { speaker: "おとこのひと", japanese: "すみません。" },
      { speaker: "おんなのひと", cue: "Oui, qu'y a-t-il ?", accepted: ["はい(、)なんですか"] },
      { speaker: "おとこのひと", japanese: "いま、なんじですか。" },
      { speaker: "おんなのひと", cue: "Donnez l'heure qu'il est (heure libre).", accepted: ["(いま)(、)*です"] },
      { speaker: "おとこのひと", japanese: "ぎんこうは、なんじまでですか。" },
      { speaker: "おんなのひと", cue: "A.M. 9 h ~ P.M. 3 h", accepted: [`${range([9, 0, "am"], [3, 0, "pm"])}です`, `${timeReading(3, 0, "pm")}までです`] },
      { speaker: "おとこのひと", japanese: "どうもありがとうございました。" },
      { speaker: "おんなのひと", cue: "Je vous en prie. Au revoir.", accepted: ["どういたしまして(。)(さようなら)"] },
    ],
    correction: {
      acceptedAnswers: ["はい、なんですか。／いま、…です。／ごぜん９じから ごご３じまでです。／どういたしまして。さようなら。"],
      explanation:
        "Reprenez les répliques de la conversation-type : はい、なんですか → いま、…です → ごぜん９じから ごご３じまでです → どういたしまして。さようなら。",
    },
    conceptIds: ["l04-time", "l04-kara-made", "l04-politeness"],
    difficulty: 2,
    source: pdf([24], "L4-6-dialogue"),
    usage: "practice",
  },
  {
    id: "l04-ex-sumimasen",
    type: "choice",
    instruction: "Pour aborder un inconnu dans la rue, vous dites :",
    choices: ["すみません。", "どういたしまして。", "さようなら。", "いただきます。"],
    correction: { acceptedAnswers: ["すみません。"], explanation: "すみません = excusez-moi / pardon." },
    conceptIds: ["l04-politeness"],
    difficulty: 1,
    source: pdf([22, 23], "L4-3"),
    usage: "both",
  },
  {
    id: "l04-ex-place-match",
    type: "match",
    instruction: "Associez chaque lieu à sa traduction.",
    pairs: [
      { left: "ゆうびんきょく", right: "bureau de poste" },
      { left: "としょかん", right: "bibliothèque" },
      { left: "びょういん", right: "hôpital" },
      { left: "えいがかん", right: "cinéma" },
      { left: "どうぶつえん", right: "zoo" },
    ],
    correction: { acceptedAnswers: ["Voir la liste たんご des lieux"], explanation: "Vocabulaire des lieux de la page 23." },
    conceptIds: ["l04-places"],
    difficulty: 1,
    source: pdf([23], "L4-5"),
    usage: "practice",
  },
  {
    id: "l04-ex-byouin-biyouin",
    type: "choice",
    instruction: "Comment s'écrit [byô-in] (hôpital) ?",
    choices: ["びよういん", "びょういん", "びょうん", "ぴょういん"],
    correction: {
      acceptedAnswers: ["びょういん"],
      explanation: "びょういん : petit ょ (byo) + voyelle longue う. びよういん (avec un grand よ) signifie « salon de coiffure » !",
    },
    conceptIds: ["l04-places"],
    difficulty: 3,
    source: supp("Orthographe d'un mot de la p23 ; attire l'attention sur le petit kana"),
    usage: "both",
  },
  {
    id: "l04-ex-tr-fr-ja",
    type: "text",
    answerKind: "japanese",
    open: false,
    instruction: "Traduisez : « Le grand magasin est ouvert jusqu'à quelle heure ? »",
    correction: {
      acceptedAnswers: ["デパートは(、)なんじまでですか"],
      explanation: "デパートは、なんじまでですか。 (litt. « Le grand magasin, c'est jusqu'à quelle heure ? »)",
    },
    conceptIds: ["l04-kara-made"],
    difficulty: 2,
    source: supp(),
    usage: "both",
  },
  // Exam-only
  {
    id: "l04-ex-exam-zoo",
    type: "text",
    answerKind: "japanese",
    open: false,
    instruction: "Le zoo est ouvert de A.M. 9:30 à P.M. 4:00. Répondez à la question.",
    prompt: "どうぶつえんは、なんじから なんじまでですか。",
    correction: {
      acceptedAnswers: [`${range([9, 30, "am"], [4, 0, "pm"])}です`],
      explanation: "ごぜん くじはん から ごご よじ まで です。 (9 h = くじ, 4 h = よじ ; 30 min = はん)",
    },
    conceptIds: ["l04-kara-made", "l04-time", "l04-gozen-gogo"],
    difficulty: 3,
    source: supp("Application nouvelle : autre lieu de la liste p23"),
    usage: "exam",
  },
  {
    id: "l04-ex-exam-now",
    type: "text",
    answerKind: "japanese",
    open: false,
    acceptDigits: false,
    instruction: "Il est 7:20. Répondez en hiragana.",
    prompt: "いま、なんじですか。",
    correction: { acceptedAnswers: [`(いま)(、)${timeReading(7, 20)}です`], explanation: "7:20 = しちじ (ou ななじ) にじゅっぷん." },
    conceptIds: ["l04-time"],
    difficulty: 2,
    source: supp("Application nouvelle"),
    usage: "exam",
  },
  {
    id: "l04-ex-exam-choice",
    type: "choice",
    instruction: "Comment lit-on 4:10 ?",
    choices: ["よんじじゅっぷん", "よじじゅっぷん", "しじじゅっぷん", "よじじゅうふん"],
    correction: { acceptedAnswers: ["よじじゅっぷん"], explanation: "4 h = よじ ; 10 minutes = じゅっぷん." },
    conceptIds: ["l04-time"],
    difficulty: 2,
    source: supp("Application nouvelle"),
    usage: "exam",
  },
]);

export const lecon04: LessonModuleInput = {
  lesson: {
    id: L,
    order: 5,
    number: 4,
    title: "Quelle heure est-il ? Horaires, noms de lieux",
    japaneseTitle: "いまなんじですか",
    description: "Lire l'heure, dire de quelle heure à quelle heure (〜から〜まで), nommer les lieux de la ville.",
    status: "available",
    objectives: [
      "Lire et dire l'heure (じ, ふん / ぷん, はん).",
      "Indiquer des horaires avec ごぜん / ごご, から et まで.",
      "Nommer les lieux de la ville (banque, poste, école…).",
      "Aborder quelqu'un et remercier (すみません, どうもありがとうございました, どういたしまして).",
    ],
    prerequisiteIds: ["lecon-03"],
    sections: [
      {
        id: "heures",
        kind: "table",
        title: "1. じかん : l'heure",
        columns: ["Heure", "Lecture"],
        rows: [
          ["1:00", "いちじ"],
          ["2:00", "にじ"],
          ["3:00", "さんじ"],
          ["4:00", "よじ"],
          ["5:00", "ごじ"],
          ["6:00", "ろくじ"],
          ["7:00", "しちじ / ななじ"],
          ["8:00", "はちじ"],
          ["9:00", "くじ"],
          ["10:00", "じゅうじ"],
          ["11:00", "じゅういちじ"],
          ["12:00", "じゅうにじ"],
        ],
        source: pdf([21]),
      },
      {
        id: "minutes",
        kind: "table",
        title: "Les minutes : ふん ou ぷん",
        columns: ["Heure", "Lecture", "Heure", "Lecture"],
        rows: [
          ["1:05", "いちじ ごふん", "1:10", "いちじ じゅっぷん"],
          ["1:15", "いちじ じゅうごふん", "1:20", "いちじ にじゅっぷん"],
          ["1:25", "いちじ にじゅうごふん", "1:30", "いちじ さんじゅっぷん"],
          ["1:35", "いちじ さんじゅうごふん", "1:40", "いちじ よんじゅっぷん"],
          ["1:45", "いちじ よんじゅうごふん", "1:50", "いちじ ごじゅっぷん"],
          ["1:55", "いちじ ごじゅうごふん", "", ""],
        ],
        source: pdf([21]),
      },
      {
        id: "exemple",
        kind: "dialogue",
        title: "2. れんしゅう : exemple",
        lines: [
          { speaker: "A", japanese: "いま、なんじですか。", romaji: "Ima, nan-ji desu ka.", french: "Quelle heure est-il ?" },
          { speaker: "B", japanese: "いま、はちじです。", romaji: "Ima, hachi-ji desu.", french: "Il est 8 heures." },
        ],
        source: pdf([22]),
      },
      {
        id: "montres",
        kind: "note",
        title: "Montres de l'exemple 2",
        tone: "warning",
        text: "Page 22, l'exemple 2 montre six montres ; la première se lit くじ じゅっぷん (9:10). Les aiguilles des montres 1 à 5 sont trop imprécises sur le scan : ces questions ne sont pas reprises.",
        source: pdf([22]),
      },
      {
        id: "vocabulaire",
        kind: "vocabulary",
        title: "3. たんご : vocabulaire de la conversation",
        vocabularyIds: [
          "l04-otokonohito",
          "l04-hito",
          "l04-onnanohito",
          "l04-sumimasen",
          "l04-nanji",
          "l04-kara",
          "l04-made",
          "l04-gozen",
          "l04-gogo",
          "l04-ginkou",
          "l04-doumo",
          "l04-douitashimashite",
          "l04-sayounara",
        ],
        source: pdf([22]),
      },
      {
        id: "dialogue",
        kind: "dialogue",
        title: "みちで : dans la rue",
        lines: [
          { speaker: "おとこのひと", japanese: "すみません。", romaji: "Sumimasen.", french: "Excusez-moi." },
          { speaker: "おんなのひと", japanese: "はい、なんですか。", romaji: "Hai, nan desu ka.", french: "Oui, qu'y a-t-il ?" },
          { speaker: "おとこのひと", japanese: "いま、なんじですか。", romaji: "Ima, nan-ji desu ka.", french: "Quelle heure est-il ?" },
          { speaker: "おんなのひと", japanese: "いま、２じ４０ぷんです。", romaji: "Ima, ni-ji yonjuppun desu.", french: "Il est 2 h 40." },
          {
            speaker: "おとこのひと",
            japanese: "ぎんこうは、なんじまでですか。",
            romaji: "Ginkô wa nan-ji made desu ka.",
            french: "La banque est ouverte jusqu'à quelle heure ?",
          },
          {
            speaker: "おんなのひと",
            japanese: "ごぜん９じから ごご３じまでです。",
            romaji: "Gozen ku-ji kara gogo san-ji made desu.",
            french: "De 9 h du matin à 3 h de l'après-midi.",
          },
          { speaker: "おとこのひと", japanese: "どうもありがとうございました。", romaji: "Dômo arigatô gozaimashita.", french: "Merci beaucoup." },
          { speaker: "おんなのひと", japanese: "どういたしまして。さようなら。", romaji: "Dô itashimashite. Sayônara.", french: "Je vous en prie. Au revoir." },
        ],
        source: pdf([23]),
      },
      {
        id: "memoriser",
        kind: "examples",
        title: "4. おぼえましょう : mémorisez",
        items: [
          { japanese: "いま、なんじですか。", romaji: "Ima, nan-ji desu ka.", french: "Quelle heure est-il ?" },
          {
            japanese: "ぎんこうは、なんじから なんじまでですか。",
            romaji: "Ginkô wa nan-ji kara nan-ji made desu ka.",
            french: "La banque est ouverte de quelle heure à quelle heure ?",
          },
        ],
        source: pdf([23]),
      },
      {
        id: "lieux",
        kind: "vocabulary",
        title: "5. たんご : les lieux",
        vocabularyIds: Array.from({ length: 17 }, (_, i) => `l04-place-${i + 1}`),
        source: pdf([23]),
      },
      {
        id: "han",
        kind: "grammar",
        title: "6. Horaires : から, まで et はん",
        rules: [
          "ごぜん = matin (A.M.) ; ごご = après-midi (P.M.).",
          "〜じから〜じまで = de … heures à … heures.",
          "はん = « et demie » : 7じはん = 7 h 30. (Le PDF l'introduit dans l'exemple sans l'expliquer.)",
        ],
        examples: [
          {
            japanese: "ぎんこうは、なんじから なんじまでですか。",
            romaji: "Ginkô wa nan-ji kara nan-ji made desu ka.",
            french: "La banque est ouverte de quelle heure à quelle heure ?",
          },
          {
            japanese: "ごぜん８じから ごご７じはんまでです。",
            romaji: "Gozen 8 ji kara gogo 7 ji han made desu.",
            french: "De 8 h du matin à 7 h 30 du soir.",
          },
        ],
        source: pdf([24]),
      },
      {
        id: "ecrire-chiffres",
        kind: "note",
        title: "Chiffres ou kana ?",
        tone: "info",
        text: "Comme dans le PDF (« ごぜん９じから »), vous pouvez taper les heures en chiffres dans les réponses : 9じ est lu くじ. Les exercices dont le but est la lecture des nombres exigent les kana.",
        source: supp(),
      },
    ],
    vocabularyIds: [],
    exerciseIds: exercises.map((e) => e.id),
    examId: "l04-exam",
    source: pdf([21, 22, 23, 24]),
  },
  vocabulary: [
    ...(
      [
        ["otokonohito", "おとこのひと", "otoko no hito", "homme", "男の人"],
        ["hito", "ひと", "hito", "personne", "人"],
        ["onnanohito", "おんなのひと", "onna no hito", "femme", "女の人"],
        ["sumimasen", "すみません", "sumimasen", "excusez-moi, pardon", undefined],
        ["nanji", "なんじ", "nan-ji", "quelle heure", "何時"],
        ["kara", "から", "kara", "depuis, de (point de départ)", undefined],
        ["made", "まで", "made", "jusqu'à", undefined],
        ["gozen", "ごぜん", "gozen", "matin (A.M.)", "午前"],
        ["gogo", "ごご", "gogo", "après-midi (P.M.)", "午後"],
        ["ginkou", "ぎんこう", "ginkô", "banque", "銀行"],
        ["doumo", "どうもありがとうございました", "dômo arigatô gozaimashita", "merci beaucoup", undefined],
        ["douitashimashite", "どういたしまして", "dô itashimashite", "je vous en prie", undefined],
        ["sayounara", "さようなら", "sayônara", "au revoir", undefined],
        ["han", "はん", "han", "et demie", "半"],
      ] as const
    ).map(([id, japanese, romaji, french, kanji]) => ({
      id: `l04-${id}`,
      japanese,
      reading: japanese,
      romaji,
      french,
      ...(kanji ? { kanji } : {}),
      lessonId: L,
      source: pdf([id === "han" ? 24 : 22]),
    })),
    ...(
      [
        ["ゆうびんきょく", "yûbin-kyoku", "bureau de poste", "郵便局"],
        ["しごと", "shigoto", "travail", "仕事"],
        ["がっこう", "gakkô", "école", "学校"],
        ["ホテル", "hoteru", "hôtel"],
        ["ひるやすみ", "hiru-yasumi", "pause-déjeuner", "昼休み"],
        ["レストラン", "resutoran", "restaurant"],
        ["デパート", "depâto", "grand magasin"],
        ["スーパー", "sûpâ", "supermarché"],
        ["びょういん", "byô-in", "hôpital", "病院"],
        ["きっさてん", "kissaten", "café (établissement)", "喫茶店"],
        ["としょかん", "tosho-kan", "bibliothèque", "図書館"],
        ["えいがかん", "eiga-kan", "cinéma", "映画館"],
        ["げきじょう", "geki-jô", "théâtre", "劇場"],
        ["きょうかい", "kyôkai", "église", "教会"],
        ["こうえん", "kôen", "parc", "公園"],
        ["どうぶつえん", "dôbutsu-en", "zoo", "動物園"],
        ["はいしゃ", "ha-isha", "dentiste", "歯医者"],
      ] as const
    ).map(([japanese, romaji, french, kanji], i) => ({
      id: `l04-place-${i + 1}`,
      japanese,
      reading: japanese,
      romaji,
      french,
      ...(kanji ? { kanji } : {}),
      lessonId: L,
      category: "lieu",
      source: pdf([23]),
    })),
  ],
  concepts: [
    { id: "l04-time", lessonId: L, label: "Lire l'heure (じ, ふん / ぷん)", sectionId: "heures" },
    { id: "l04-kara-made", lessonId: L, label: "〜から〜まで", sectionId: "han" },
    { id: "l04-gozen-gogo", lessonId: L, label: "ごぜん / ごご et はん", sectionId: "han" },
    { id: "l04-places", lessonId: L, label: "Les lieux", sectionId: "lieux" },
    { id: "l04-politeness", lessonId: L, label: "すみません, どうもありがとうございました, どういたしまして", sectionId: "dialogue" },
  ],
  exercises,
  exam: {
    id: "l04-exam",
    lessonId: L,
    questionIds: [
      "l04-ex-2-1-2",
      "l04-ex-2-1-4",
      "l04-ex-2-1-5",
      "l04-ex-read-1",
      "l04-ex-read-2",
      "l04-ex-read-5",
      "l04-ex-6-1",
      "l04-ex-6-3",
      "l04-ex-6-6",
      "l04-ex-6-9",
      "l04-ex-dialogue-fill",
      "l04-ex-sumimasen",
      "l04-ex-byouin-biyouin",
      "l04-ex-tr-fr-ja",
      "l04-ex-exam-zoo",
      "l04-ex-exam-now",
      "l04-ex-exam-choice",
    ],
    questionCount: 8,
  },
};
