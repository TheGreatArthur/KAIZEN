import { type ExerciseDraft, forLesson, type LessonModuleInput, pdf, supp, tile, tiles } from "../helpers";

const L = "lecon-10";

const NA_NEG = "[ではありません|じゃありません]";

/** -i adjective → negative stem: おおきい → おおきく, いい → よく. */
function iNegative(adj: string): string {
  return adj === "いい" ? "よくない" : `${adj.slice(0, -1)}くない`;
}

const I_TABLE: [string, string][] = [
  ["いい", "bon"],
  ["わるい", "mauvais"],
  ["とおい", "loin"],
  ["ちかい", "proche"],
  ["ほそい", "mince"],
  ["ふとい", "gros(se)"],
  ["おいしい", "délicieux(se)"],
  ["まずい", "fade, sans saveur"],
  ["むずかしい", "difficile"],
  ["やさしい", "facile"],
];

const NA_TABLE: [string, string][] = [
  ["べんり", "pratique, commode"],
  ["ふべん", "pas pratique"],
  ["しずか", "calme, tranquille"],
  ["かんたん", "facile, simple"],
];

const iTableExercises: ExerciseDraft[] = I_TABLE.map(([adj, fr], i) => ({
  id: `l10-ex-1-i-${i + 1}`,
  type: "text",
  answerKind: "japanese",
  open: false,
  instruction: "Donnez la forme négative (présent poli).",
  prompt: `${adj}です`,
  glossary: [{ japanese: adj, french: fr }],
  correction: {
    acceptedAnswers: [`${iNegative(adj)}です`],
    explanation: adj === "いい" ? "Exception : いい → よくないです." : `On enlève le い final et on ajoute くないです : ${adj} → ${iNegative(adj)}です.`,
    rule: "adj. -i : -い → -くないです (いい → よくないです).",
  },
  conceptIds: ["l10-i-negative"],
  difficulty: adj === "いい" ? 3 : 1,
  source: pdf([52], "L10-1", `Forme négative à compléter n° ${i + 1}`),
  usage: "both",
}));

const naTableExercises: ExerciseDraft[] = NA_TABLE.slice(2).map(([adj, fr], i) => ({
  id: `l10-ex-1-na-${i + 1}`,
  type: "text",
  answerKind: "japanese",
  open: false,
  instruction: "Donnez la forme négative (présent poli).",
  prompt: `${adj}です`,
  glossary: [{ japanese: adj, french: fr }],
  correction: {
    acceptedAnswers: [`${adj}${NA_NEG}`],
    explanation: `Adjectif en -na : ${adj}です → ${adj}では ありません.`,
    rule: "adj. -na : です → では ありません.",
  },
  conceptIds: ["l10-na-negative"],
  difficulty: 1,
  source: pdf([53], "L10-1", `Forme négative à compléter n° ${i + 3}`),
  usage: "both",
}));

/** PDF p53 れい1 items. */
const EX1: [n: number, adj: string, noun: string, nounFr: string][] = [
  [1, "あかるい", "へや", "pièce, chambre"],
  [2, "かんたんな", "もんだい", "problème, question"],
  [3, "むずかしい", "しつもん", "question"],
];

const ex1Exercises: ExerciseDraft[] = EX1.map(([n, adj, noun, nounFr]) => ({
  id: `l10-ex-2-1-${n}`,
  type: "text",
  answerKind: "japanese",
  open: false,
  instruction: "Répondez par la négative, comme dans l'exemple 1 (R2).",
  prompt: `これは、${adj} ${noun}ですね。`,
  glossary: [{ japanese: noun, french: nounFr }],
  correction: {
    acceptedAnswers: [`いいえ(、)${adj}${noun}${NA_NEG}`],
    explanation: `Avec un nom après l'adjectif, la négation porte sur です : いいえ、${adj} ${noun}では ありません。`,
  },
  conceptIds: ["l10-noun-negative"],
  difficulty: 2,
  source: pdf([53], "L10-2-ex1", `Item ${n}`),
  usage: "both",
}));

/** PDF p54 れい2 items. */
const EX2: [n: number, noun: string, adj: string, nounFr: string][] = [
  [1, "へや", "しずかな", "pièce"],
  [2, "がっこう", "ひろい", "école"],
  [3, "おかし", "おいしい", "gâteau"],
  [4, "あなたの うち", "べんりな", "votre maison"],
  [5, "えいが", "ながい", "film"],
  [6, "こうえん", "きれいな", "parc"],
  [7, "みかん", "あたらしい", "mandarine"],
  [8, "にほんご", "むずかしい", "japonais"],
];

const negativeOf = (adj: string) => (adj.endsWith("な") ? `${adj.slice(0, -1)}${NA_NEG}` : `${iNegative(adj)}です`);
const plain = (adj: string) => (adj.endsWith("な") ? adj.slice(0, -1) : adj);

const ex2Exercises: ExerciseDraft[] = EX2.map(([n, noun, adj, nounFr]) => {
  const subject = noun.startsWith("あなたの") ? noun : `この${noun}`;
  return {
    id: `l10-ex-2-2-${n}`,
    type: "dialogue",
    instruction: `Dialoguez comme dans l'exemple 2 : ${noun} (${nounFr}) ／ ${adj}.`,
    lines: [
      { speaker: "Q", cue: "Posez la question.", accepted: [`${subject}は(、)${plain(adj)}ですか`] },
      { speaker: "R1", cue: "Répondez : oui, très.", accepted: [`はい(、)とても${plain(adj)}です`] },
      { speaker: "R2", cue: "Répondez : non, pas tellement.", accepted: [`いいえ(、)あまり${negativeOf(adj)}`] },
    ],
    correction: {
      acceptedAnswers: [
        `${subject}は、${plain(adj)}ですか。／はい、とても ${plain(adj)}です。／いいえ、あまり ${negativeOf(adj).replace(/\[([^|]+)\|[^\]]+\]/, "$1")}。`,
      ],
      explanation: "とても = très (phrase affirmative) ; あまり = pas tellement (toujours avec une négation).",
      rule: adj.endsWith("な") ? "adj. -na : では ありません." : "adj. -i : -くないです.",
    },
    conceptIds: [adj.endsWith("な") ? "l10-na-negative" : "l10-i-negative", "l10-totemo-amari"],
    difficulty: 3,
    source: pdf([54], "L10-2-ex2", `Item ${n}`),
    usage: "practice",
  };
});

/** PDF p56 homework with antonym. */
const HOMEWORK: [n: number, noun: string, adj: string, opposite: string, nounFr: string][] = [
  [1, "あなたの うち", "えきから ちかい", "とおい", "votre maison / proche de la gare"],
  [2, "ネクタイ", "たかい", "やすい", "cravate / cher"],
  [3, "あのひと", "いい", "わるい", "cette personne / bien"],
  [4, "おんなのひと", "ほそい", "ふとい", "femme / mince"],
  [5, "かわ", "きれいな", "きたない", "rivière / propre"],
  [6, "ことしの にほんの なつ", "あつい", "さむい", "l'été au Japon cette année / chaud"],
  [7, "さいふ", "あたらしい", "ふるい", "portefeuille / neuf"],
];

const homeworkExercises: ExerciseDraft[] = HOMEWORK.map(([n, noun, adj, opposite, fr]) => {
  const lastWord = adj.split(" ").pop()!;
  const prefix = adj.includes(" ") ? adj.split(" ").slice(0, -1).join("") : "";
  return {
    id: `l10-ex-6-${n}`,
    type: "text",
    answerKind: "japanese",
    open: false,
    instruction: `Répondez « non, pas tellement… », puis donnez le contraire (${fr}).`,
    prompt: `${noun.startsWith("あ") ? noun : `この ${noun}`}は、${adj}ですか。`,
    glossary:
      n === 1
        ? [{ japanese: "えき", french: "gare" }]
        : n === 5
          ? [{ japanese: "かわ", french: "rivière" }]
          : n === 7
            ? [{ japanese: "さいふ", french: "portefeuille" }]
            : n === 6
              ? [{ japanese: "なつ", french: "été" }]
              : [],
    correction: {
      acceptedAnswers: [`いいえ(、)あまり(${prefix})${negativeOf(lastWord)}(。)${opposite}です`],
      explanation: `いいえ、あまり ${negativeOf(lastWord).replace(/\[([^|]+)\|[^\]]+\]/, "$1")}。${opposite}です。`,
      rule: "あまり + forme négative = pas tellement.",
    },
    conceptIds: [lastWord.endsWith("な") ? "l10-na-negative" : "l10-i-negative", "l10-totemo-amari"],
    difficulty: lastWord === "いい" ? 3 : 2,
    source: pdf([56], "L10-6", `Item ${n}`),
    usage: "both",
  };
});

const QUESTIONS: [n: number, q: string, accepted: string, explanation: string][] = [
  [1, "フランソワさんの スーツは、あたらしい ですか。", "いいえ(、)あたらしくないです(。)(ふるいです)", "いいえ、あたらしくないです。ふるいです。"],
  [2, "フランソワさんの とけいは、いくら でしたか。", "さんまんえん(ぐらい)でした", "３０,０００えんぐらいでした (さんまん えん)."],
  [3, "フランスたいしかんの パーティーは なんがつ なんにち ですか。", "ごがついつかです", "あさって、５がつ いつかです。"],
  [4, "きょうは、なんがつ なんにち なんようび ですか。", "ごがつみっか(、)かようびです", "きょうは、５がつ みっか かようびです。"],
  [5, "フランスたいしかんは どこ ですか。", "みなとくです", "みなとく (quartier des ambassades à Tokyo)."],
];

const questionExercises: ExerciseDraft[] = QUESTIONS.map(([n, q, accepted, explanation]) => ({
  id: `l10-ex-4-${n}`,
  type: "text",
  answerKind: "japanese",
  open: false,
  instruction: "Répondez d'après le dialogue « フランスたいしかんの パーティーは、いつですか ».",
  prompt: q,
  correction: { acceptedAnswers: [accepted], explanation },
  conceptIds: n === 1 ? ["l10-i-negative"] : ["l10-time-markers"],
  difficulty: 2,
  source: pdf([55], "L10-4", `Question ${n}`),
  usage: "both",
}));

const exercises = forLesson(L, [
  ...iTableExercises,
  ...naTableExercises,
  ...ex1Exercises,
  ...ex2Exercises,
  ...questionExercises,
  ...homeworkExercises,
  {
    id: "l10-ex-time-markers",
    type: "fill",
    instruction: "Complétez avec に, ごろ, から, まで ou ぐらい.",
    template: "７じ{{0}} おきます。／１２じはん{{1}} たべます。／９じ{{2}} ５じ{{3}} はたらきます。／３０,０００えん{{4}} でした。",
    glossary: [{ japanese: "はたらきます", french: "travailler" }],
    blanks: [
      { accepted: ["に"], choices: ["に", "ごろ", "から", "まで", "ぐらい"] },
      { accepted: ["ごろ"], choices: ["に", "ごろ", "から", "まで", "ぐらい"] },
      { accepted: ["から"], choices: ["に", "ごろ", "から", "まで", "ぐらい"] },
      { accepted: ["まで"], choices: ["に", "ごろ", "から", "まで", "ぐらい"] },
      { accepted: ["ぐらい"], choices: ["に", "ごろ", "から", "まで", "ぐらい"] },
    ],
    correction: {
      acceptedAnswers: ["に / ごろ / から / まで / ぐらい"],
      explanation: "に : heure précise ; ごろ : vers (moment) ; から : à partir de ; まで : jusqu'à ; ぐらい : environ (quantité, durée).",
    },
    conceptIds: ["l10-time-markers"],
    difficulty: 2,
    source: pdf([56], "L10-5", "Tableau de grammaire transformé en texte à trous"),
    usage: "both",
  },
  {
    id: "l10-ex-amari-choice",
    type: "choice",
    instruction: "Quelle phrase est correcte ?",
    choices: ["この カメラは、あまり おおきいです。", "この カメラは、あまり おおきくないです。", "この カメラは、とても おおきくないです。"],
    correction: {
      acceptedAnswers: ["この カメラは、あまり おおきくないです。"],
      explanation: "あまり s'emploie avec une forme négative ; とても avec une forme affirmative.",
    },
    conceptIds: ["l10-totemo-amari"],
    difficulty: 2,
    source: pdf([54], "L10-2-ex2"),
    usage: "both",
  },
  {
    id: "l10-ex-wakarimasen",
    type: "choice",
    instruction: "Vous n'avez pas compris. Que dites-vous (comme François dans le dialogue) ?",
    choices: ["わかりませんでした。もう１ど いってください。", "いいえ、だめです。", "ちょっと みせて ください。"],
    correction: {
      acceptedAnswers: ["わかりませんでした。もう１ど いってください。"],
      explanation: "わかりませんでした = je n'ai pas compris ; もう１ど いってください = répétez, s'il vous plaît.",
    },
    conceptIds: ["l10-time-markers"],
    difficulty: 1,
    source: pdf([55], "L10-3"),
    usage: "both",
  },
  // Exam-only
  {
    id: "l10-ex-exam-i",
    type: "text",
    answerKind: "japanese",
    open: false,
    instruction: "Traduisez : « Ce livre n'est pas intéressant. » (intéressant = おもしろい)",
    correction: { acceptedAnswers: ["このほんは(、)おもしろくないです"], explanation: "おもしろい → おもしろくないです。" },
    conceptIds: ["l10-i-negative"],
    difficulty: 2,
    source: supp("Application nouvelle avec un adjectif non vu (donné dans la consigne)"),
    usage: "exam",
  },
  {
    id: "l10-ex-exam-na",
    type: "text",
    answerKind: "japanese",
    open: false,
    instruction: "Traduisez : « Cette ville n'est pas calme. » (ville = まち)",
    correction: { acceptedAnswers: [`このまちは(、)しずか${NA_NEG}`], explanation: "この まちは、しずかでは ありません。 (exemple 2' de la p53)" },
    conceptIds: ["l10-na-negative"],
    difficulty: 2,
    source: pdf([53], "L10-1", "Exemple du cours"),
    usage: "exam",
  },
  {
    id: "l10-ex-exam-yoku",
    type: "choice",
    instruction: "Quelle est la forme négative de いいです ?",
    choices: ["いくないです", "よくないです", "いいではありません", "いいないです"],
    correction: { acceptedAnswers: ["よくないです"], explanation: "Exception : いい → よくないです." },
    conceptIds: ["l10-i-negative"],
    difficulty: 2,
    source: pdf([52], "L10-1"),
    usage: "exam",
  },
]);

export const lecon10: LessonModuleInput = {
  lesson: {
    id: L,
    order: 11,
    number: 10,
    title: "Adjectifs négatifs",
    japaneseTitle: "あたらしくないです",
    description: "Forme négative des adjectifs (-くないです, では ありません), とても / あまり, marqueurs de temps.",
    status: "available",
    objectives: [
      "Mettre un adjectif en -i à la forme négative (おおきくないです, よくないです).",
      "Mettre un adjectif en -na à la forme négative (しずかでは ありません).",
      "Nuancer avec とても et あまり.",
      "Distinguer に, ごろ, から, まで et ぐらい.",
    ],
    prerequisiteIds: ["lecon-09"],
    sections: [
      {
        id: "regle",
        kind: "grammar",
        title: "L'adjectif négatif au présent",
        rules: ["(nom) は (adjectif en -na, sans な) では ありません.", "(nom) は (adjectif en -i, sans い) くないです.", "ない = forme de la négation."],
        examples: [
          { japanese: "あたらしい かさ", romaji: "Atarashii kasa", french: "Un parapluie neuf." },
          { japanese: "この かさは、あたらしいです。", romaji: "Kono kasa wa atarashii desu.", french: "Ce parapluie est neuf." },
          { japanese: "この かさは、あたらしくないです。", romaji: "Kono kasa wa atarashiku nai desu.", french: "Ce parapluie n'est pas neuf." },
        ],
        source: pdf([52]),
      },
      {
        id: "illustration",
        kind: "illustration",
        title: "Contrastes",
        illustration: tiles(
          "Un grand homme et un petit homme ; une rue bruyante et un jardin calme.",
          [
            tile("man", "おおきい", "grand"),
            tile("child", "ちいさい", "petit"),
            tile(["city", "loud"], "うるさい", "bruyant"),
            tile(["park", "muted"], "しずか", "calme"),
          ],
          [52],
          "pairs",
        ),
        source: pdf([52]),
      },
      {
        id: "tableau-i",
        kind: "table",
        title: "1. Adjectifs en -i",
        columns: ["Affirmatif", "Négatif", "Traduction"],
        rows: [["おおきいです", "おおきくないです", "grand"], ...I_TABLE.map(([adj, fr]) => [`${adj}です`, adj === "いい" ? "よくないです *" : "…", fr])],
        source: pdf([52]),
      },
      {
        id: "tableau-na",
        kind: "table",
        title: "Adjectifs en -na",
        columns: ["Affirmatif", "Négatif", "Traduction"],
        rows: [
          ["げんきです", "げんきでは ありません", "en forme"],
          ["べんりです", "べんりでは ありません", "pratique, commode"],
          ["ふべんです", "ふべんでは ありません", "pas pratique"],
          ["しずかです", "…", "calme, tranquille"],
          ["かんたんです", "…", "facile, simple"],
        ],
        source: pdf([53]),
      },
      {
        id: "exemple-na",
        kind: "examples",
        title: "Exemple",
        items: [
          { japanese: "しずかな まち", romaji: "Shizuka-na machi", french: "Une ville calme." },
          { japanese: "この まちは、しずかです。", romaji: "Kono machi wa shizuka desu.", french: "Cette ville est calme." },
          { japanese: "この まちは、しずかでは ありません。", romaji: "Kono machi wa shizuka dewa arimasen.", french: "Cette ville n'est pas calme." },
        ],
        source: pdf([53]),
      },
      {
        id: "exemples-dialogue",
        kind: "dialogue",
        title: "2. れんしゅう : exemples",
        lines: [
          {
            speaker: "Q",
            japanese: "これは、おおきいカメラ ですね。",
            romaji: "Kore wa ôkii kamera desu ne.",
            french: "C'est un grand appareil photo, n'est-ce pas ?",
          },
          { speaker: "R1", japanese: "はい、おおきいカメラです。", romaji: "Hai, ôkii kamera desu.", french: "Oui, c'est un grand appareil." },
          {
            speaker: "R2",
            japanese: "いいえ、おおきいカメラではありません。",
            romaji: "Iie, ôkii kamera dewa arimasen.",
            french: "Non, ce n'est pas un grand appareil.",
          },
          { speaker: "Q", japanese: "このカメラは、おおきい ですか。", romaji: "Kono kamera wa ôkii desu ka.", french: "Cet appareil est-il grand ?" },
          { speaker: "R1", japanese: "はい、とても おおきいです。", romaji: "Hai, totemo ôkii desu.", french: "Oui, très grand." },
          { speaker: "R2", japanese: "いいえ、あまり おおきくないです。", romaji: "Iie, amari ôkikunai desu.", french: "Non, pas tellement." },
        ],
        source: pdf([53, 54]),
      },
      {
        id: "vocabulaire",
        kind: "vocabulary",
        title: "3. たんご : vocabulaire",
        vocabularyIds: [
          "l10-mouichido",
          "l10-ittekudasai",
          "l10-gurai",
          "l10-chotto",
          "l10-dame",
          "l10-tokorode",
          "l10-taishikan",
          "l10-paatii",
          "l10-minatoku",
          "l10-ku",
          "l10-nai",
          "l10-amari",
          "l10-totemo",
          "l10-heya",
          "l10-mondai",
          "l10-shitsumon",
          "l10-eiga",
          "l10-kouen",
        ],
        source: pdf([53, 54]),
      },
      {
        id: "dialogue",
        kind: "dialogue",
        title: "フランスたいしかんの パーティーは、いつですか",
        lines: [
          {
            speaker: "ゆうこ",
            japanese: "そのスーツは、あたらしいスーツ ですか。",
            romaji: "Sono sûtsu wa atarashii sûtsu desu ka.",
            french: "Ce costume, il est neuf ?",
          },
          {
            speaker: "フランソワ",
            japanese: "いいえ、あたらしくない です。ふるい です。",
            romaji: "Iie, atarashiku nai desu. Furui desu.",
            french: "Non, il n'est pas neuf. Il est vieux.",
          },
          {
            speaker: "ゆうこ",
            japanese: "そのとけいは、とても きれい ですね。",
            romaji: "Sono tokei wa totemo kirei desu ne.",
            french: "Cette montre est très belle !",
          },
          {
            speaker: "フランソワ",
            japanese: "わかりませんでした。もう１ど いってください。",
            romaji: "Wakarimasen deshita. Mô 1 do itte kudasai.",
            french: "Je n'ai pas compris. Répétez, s'il vous plaît.",
          },
          { speaker: "ゆうこ", japanese: "きれいな とけい ですね。", romaji: "Kirei-na tokei desu ne.", french: "C'est une belle montre !" },
          {
            speaker: "フランソワ",
            japanese: "ええ、ありがとう。これは、あたらしい です。",
            romaji: "Ee, arigatô. Kore wa atarashii desu.",
            french: "Oui, merci. Elle est neuve.",
          },
          { speaker: "ゆうこ", japanese: "いくら でしたか。", romaji: "Ikura deshita ka.", french: "Combien a-t-elle coûté ?" },
          { speaker: "フランソワ", japanese: "３０,０００ えんぐらい でした。", romaji: "30.000 en gurai deshita.", french: "Environ 30 000 yens." },
          { speaker: "ゆうこ", japanese: "ちょっと みせて ください。", romaji: "Chotto misete kudasai.", french: "Montre-la-moi un peu." },
          { speaker: "フランソワ", japanese: "はい、どうぞ。", romaji: "Hai, dôzo.", french: "Tiens." },
          {
            speaker: "ゆうこ",
            japanese: "いい ですね。これを、わたしに ください。",
            romaji: "Ii desu ne. Kore o watashi ni kudasai.",
            french: "Elle est bien. Donne-la-moi.",
          },
          {
            speaker: "フランソワ",
            japanese: "いいえ、だめ です。ところで、フランスたいしかんの パーティーは いつ ですか。",
            romaji: "Iie, dame desu. Tokoro de, Furansu taishikan no pâti wa itsu desu ka.",
            french: "Non, pas question. Au fait, la réception de l'ambassade de France, c'est quand ?",
          },
          {
            speaker: "ゆうこ",
            japanese: "あさって です。５がつ いつか です。",
            romaji: "Asatte desu. 5 gatsu itsuka desu.",
            french: "Après-demain. Le 5 mai.",
          },
          {
            speaker: "フランソワ",
            japanese: "あさっては、なんようび ですか。",
            romaji: "Asatte wa nan-yôbi desu ka.",
            french: "Après-demain, c'est quel jour ?",
          },
          {
            speaker: "ゆうこ",
            japanese: "きょうは、５がつみっか かようび ですね。あしたは、５がつよっか すいようび、あさっては、５がつ いつか もくようび です。",
            romaji: "Kyô wa 5 gatsu mikka, ka-yôbi desu ne. Ashita wa 5 gatsu yokka, sui-yôbi. Asatte wa 5 gatsu itsuka, moku-yôbi desu.",
            french: "Aujourd'hui, c'est mardi 3 mai. Demain, mercredi 4 mai, et après-demain, jeudi 5 mai.",
          },
          {
            speaker: "フランソワ",
            japanese: "フランスたいしかんは、どこ ですか。",
            romaji: "Furansu taishikan wa doko desu ka.",
            french: "Où est l'ambassade de France ?",
          },
          { speaker: "ゆうこ", japanese: "みなとくです。", romaji: "Minato-ku desu.", french: "À Minato-ku." },
        ],
        source: pdf([55]),
      },
      {
        id: "marqueurs",
        kind: "table",
        title: "5. ぶんぽう : indicateurs de temps",
        columns: ["Particule", "Usage", "Sens"],
        rows: [
          ["に", "une heure, un jour, un mois, une date précise", "à ; en ; le"],
          ["ごろ", "approximation pour un moment ponctuel", "vers, environ"],
          ["から", "point de départ dans le temps", "à partir de, depuis"],
          ["まで", "limite dans le temps", "jusqu'à"],
          ["ぐらい", "approximation pour une durée", "environ"],
        ],
        source: pdf([56]),
      },
      {
        id: "exemple-devoirs",
        kind: "dialogue",
        title: "6. しゅくだい : exemple",
        lines: [
          { speaker: "Q", japanese: "このカメラは、おおきい ですか。", romaji: "Kono kamera wa ôkii desu ka.", french: "Cet appareil est-il grand ?" },
          { speaker: "R1", japanese: "はい、とても おおきいです。", romaji: "Hai, totemo ôkii desu.", french: "Oui, très grand." },
          {
            speaker: "R2",
            japanese: "いいえ、あまり おおきくないです。ちいさいです。",
            romaji: "Iie, amari ôkikunai desu. Chiisai desu.",
            french: "Non, pas tellement. Il est petit.",
          },
        ],
        source: pdf([56]),
      },
    ],
    vocabularyIds: [],
    exerciseIds: exercises.map((e) => e.id),
    examId: "l10-exam",
    source: pdf([52, 53, 54, 55, 56]),
  },
  vocabulary: [
    ...I_TABLE.map(([adj, fr], i) => ({
      id: `l10-i-${i + 1}`,
      japanese: adj,
      reading: adj,
      french: fr,
      lessonId: L,
      category: "adjectif -i",
      source: pdf([52]),
    })),
    ...NA_TABLE.map(([adj, fr], i) => ({
      id: `l10-na-${i + 1}`,
      japanese: `${adj}な`,
      reading: `${adj}な`,
      french: fr,
      lessonId: L,
      category: "adjectif -na",
      source: pdf([53]),
    })),
    ...(
      [
        ["mouichido", "もう１ど", "もういちど", "mô 1 do", "encore une fois", 54],
        ["ittekudasai", "いってください", "いってください", "itte kudasai", "dites, s'il vous plaît", 54],
        ["gurai", "ぐらい", "ぐらい", "gurai", "environ", 54],
        ["chotto", "ちょっと", "ちょっと", "chotto", "un peu", 54],
        ["dame", "だめ", "だめ", "dame", "impossible, pas bien", 54],
        ["tokorode", "ところで", "ところで", "tokoro de", "à propos, au fait", 54],
        ["taishikan", "たいしかん", "たいしかん", "taishikan", "ambassade", 54],
        ["paatii", "パーティー", "パーティー", "pâtî", "réception, soirée", 54],
        ["minatoku", "みなとく", "みなとく", "Minato-ku", "Minato-ku (quartier des ambassades)", 54],
        ["ku", "く", "く", "ku", "arrondissement", 54],
        ["nai", "ない", "ない", "nai", "forme neutre de « arimasen »", 54],
        ["amari", "あまり", "あまり", "amari", "pas tellement (+ négation)", 54],
        ["totemo", "とても", "とても", "totemo", "très", 54],
        ["heya", "へや", "へや", "heya", "pièce, chambre", 53],
        ["mondai", "もんだい", "もんだい", "mondai", "problème, question", 53],
        ["shitsumon", "しつもん", "しつもん", "shitsumon", "question", 53],
        ["eiga", "えいが", "えいが", "eiga", "film", 54],
        ["kouen", "こうえん", "こうえん", "kôen", "parc", 54],
        ["eki", "えき", "えき", "eki", "gare", 56],
        ["kawa", "かわ", "かわ", "kawa", "rivière", 56],
        ["saifu", "さいふ", "さいふ", "saifu", "portefeuille", 56],
      ] as const
    ).map(([id, japanese, reading, romaji, french, page]) => ({
      id: `l10-${id}`,
      japanese,
      reading,
      romaji,
      french,
      ...(id === "heya"
        ? { kanji: "部屋" }
        : id === "eki"
          ? { kanji: "駅" }
          : id === "kawa"
            ? { kanji: "川" }
            : id === "eiga"
              ? { kanji: "映画" }
              : id === "taishikan"
                ? { kanji: "大使館" }
                : {}),
      lessonId: L,
      source: pdf([page]),
    })),
  ],
  concepts: [
    { id: "l10-i-negative", lessonId: L, label: "Adjectif en -i négatif (-くないです)", sectionId: "regle" },
    { id: "l10-na-negative", lessonId: L, label: "Adjectif en -na négatif (では ありません)", sectionId: "tableau-na" },
    { id: "l10-noun-negative", lessonId: L, label: "Adjectif + nom à la forme négative", sectionId: "exemples-dialogue" },
    { id: "l10-totemo-amari", lessonId: L, label: "とても / あまり", sectionId: "exemples-dialogue" },
    { id: "l10-time-markers", lessonId: L, label: "に, ごろ, から, まで, ぐらい", sectionId: "marqueurs" },
  ],
  exercises,
  exam: {
    id: "l10-exam",
    lessonId: L,
    questionIds: [
      "l10-ex-1-i-1",
      "l10-ex-1-i-3",
      "l10-ex-1-i-7",
      "l10-ex-1-i-9",
      "l10-ex-1-na-1",
      "l10-ex-1-na-2",
      "l10-ex-2-1-1",
      "l10-ex-2-1-2",
      "l10-ex-4-1",
      "l10-ex-4-3",
      "l10-ex-6-2",
      "l10-ex-6-3",
      "l10-ex-6-5",
      "l10-ex-time-markers",
      "l10-ex-amari-choice",
      "l10-ex-exam-i",
      "l10-ex-exam-na",
      "l10-ex-exam-yoku",
    ],
    questionCount: 9,
  },
};
