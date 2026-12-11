import { timeReading } from "@/lib/japanese/numbers";
import { type ExerciseDraft, forLesson, type LessonModuleInput, pdf, supp, tile, tiles } from "../helpers";

const L = "lecon-06";

type T = [number, number];
const t = ([h, m]: T) => timeReading(h, m);
const hhmm = ([h, m]: T) => `${h}:${String(m).padStart(2, "0")}`;

/** Drawing of each activity of the p31 exercise, in order. */
const ACTIVITY_DRAWINGS = ["rice", "school", "speaking", "telephone", "coffee", "headphone", "open-book", "envelope", "tv", "memo", "bed"];

/** PDF p31 exercise 2. */
const SCHEDULE: [n: number, question: string, object: string, verb: string, french: string, from: T, to?: T][] = [
  [1, "なんじに あさごはんを たべますか。", "あさごはんを", "たべます", "petit-déjeuner", [8, 10]],
  [2, "なんじに がっこうへ いきますか。", "がっこうへ", "いきます", "aller à l'école", [9, 20]],
  [3, "なんじから なんじまで にほんごを はなしますか。", "にほんごを", "はなします", "parler japonais", [6, 30], [8, 0]],
  [4, "なんじから なんじまで でんわを しますか。", "でんわを", "します", "téléphoner", [9, 30], [10, 15]],
  [5, "なんじに コーヒーを のみますか。", "コーヒーを", "のみます", "café", [3, 0]],
  [6, "なんじから なんじまで おんがくを ききますか。", "おんがくを", "ききます", "écouter de la musique", [8, 20], [9, 25]],
  [7, "なんじから なんじまで ほんを よみますか。", "ほんを", "よみます", "lire un livre", [9, 40], [10, 5]],
  [8, "なんじから なんじまで てがみを かきますか。", "てがみを", "かきます", "écrire une lettre", [4, 55], [5, 10]],
  [9, "なんじから なんじまで テレビを みますか。", "テレビを", "みます", "regarder la télé", [8, 50], [9, 10]],
  [10, "なんじから なんじまで しゅくだいを しますか。", "しゅくだいを", "します", "faire ses devoirs", [9, 30], [10, 20]],
  [11, "なんじに ねますか。", "", "ねます", "se coucher", [11, 10]],
];

const scheduleExercises: ExerciseDraft[] = SCHEDULE.map(([n, question, object, verb, french, from, to]) => ({
  id: `l06-ex-2-${n}`,
  type: "text",
  answerKind: "japanese",
  open: false,
  instruction: `Répondez avec l'heure indiquée (${french}) : ${to ? `${hhmm(from)} ~ ${hhmm(to)}` : hhmm(from)}.`,
  prompt: question,
  illustration: tiles(
    `${french} : ${to ? `${hhmm(from)} ~ ${hhmm(to)}` : hhmm(from)}`,
    [tile(ACTIVITY_DRAWINGS[n - 1], undefined, french, { clock: hhmm(from) }), ...(to ? [tile([], undefined, "jusqu'à", { clock: hhmm(to) })] : [])],
    [31],
    "row",
  ),
  correction: {
    acceptedAnswers: [to ? `${t(from)}から${t(to)}まで(${object})${verb}` : `${t(from)}に(${object})${verb}`],
    explanation: to
      ? `Pour une durée : 〜から〜まで, sans に : ${t(from).replace(/\[([^|\]]+)[^\]]*\]/g, "$1")}から ${t(to).replace(/\[([^|\]]+)[^\]]*\]/g, "$1")}まで ${object} ${verb}。`
      : `Pour un moment précis : heure + に : ${t(from).replace(/\[([^|\]]+)[^\]]*\]/g, "$1")}に ${object} ${verb}。`,
    rule: "(temps) に + verbe ; 〜から〜まで pour une durée.",
  },
  conceptIds: ["l06-ni-time", "l06-masu-present", ...(to ? ["l06-kara-made"] : [])],
  difficulty: to ? 3 : 2,
  source: pdf([31], "L6-2", `Item ${n}`),
  usage: "both",
}));

/** PDF p34 exercise 2: dictionary form → -masu form. */
const VERBS: [string, string, 1 | 2 | 3, string][] = [
  ["いく", "いきます", 1, "aller"],
  ["はなす", "はなします", 1, "parler"],
  ["いる", "います", 2, "être, exister (êtres vivants)"],
  ["みせる", "みせます", 2, "montrer"],
  ["かく", "かきます", 1, "écrire"],
  ["よむ", "よみます", 1, "lire"],
  ["のむ", "のみます", 1, "boire"],
  ["まつ", "まちます", 1, "attendre"],
  ["かえる", "かえります", 1, "rentrer, retourner"],
  ["だ", "です", 3, "être"],
  ["みる", "みます", 2, "regarder"],
  ["たべる", "たべます", 2, "manger"],
  ["あける", "あけます", 2, "ouvrir"],
  ["ねる", "ねます", 2, "dormir, se coucher"],
  ["きく", "ききます", 1, "écouter"],
  ["おわる", "おわります", 1, "se terminer"],
  ["ある", "あります", 1, "être, exister (objets)"],
  ["くる", "きます", 3, "venir"],
  ["する", "します", 3, "faire"],
];

const GROUP_LABEL = { 1: "1er groupe (verbe en -u)", 2: "2e groupe (verbe en -ru)", 3: "irrégulier" } as const;

const masuExercises: ExerciseDraft[] = VERBS.map(([dict, masu, group, fr], i) => ({
  id: `l06-ex-5-2-${i + 1}`,
  type: "text",
  answerKind: "japanese",
  open: false,
  instruction: "Donnez la forme en -masu de ce verbe.",
  prompt: dict,
  glossary: [{ japanese: dict, french: fr }],
  correction: {
    acceptedAnswers: [masu],
    explanation:
      group === 2
        ? `${dict} est un verbe du 2e groupe : on remplace る par ます → ${masu}.`
        : group === 1
          ? `${dict} est un verbe du 1er groupe : la dernière syllabe passe de la colonne -u à la colonne -i, puis ます → ${masu}.`
          : `${dict} est irrégulier : ${masu}.`,
    rule: "2e groupe : -る → -ます ; 1er groupe : -u → -i + ます ; irréguliers : だ → です, くる → きます, する → します.",
  },
  conceptIds: [group === 3 ? "l06-irregular" : group === 1 ? "l06-group1" : "l06-group2"],
  difficulty: group === 1 && (dict === "かえる" || dict === "ある" || dict === "おわる") ? 3 : 2,
  source: pdf([34], "L6-5-ex2", `Verbe ${i + 1}`),
  usage: "both",
}));

const groupExercises: ExerciseDraft[] = (
  [
    ["かえる", 1, "かえる se termine par る, mais c'est un verbe du 1er groupe : かえります (る → り). Le tableau p33 le classe au 1er groupe."],
    ["ある", 1, "ある est un verbe du 1er groupe : あります. (Sur la copie scannée, un élève l'a classé à tort au 2e groupe.)"],
    ["みる", 2, "みる est un verbe du 2e groupe : みます."],
    ["する", 3, "する est irrégulier : します."],
  ] as const
).map(([dict, group, explanation], i) => ({
  id: `l06-ex-group-${i + 1}`,
  type: "choice",
  instruction: `À quel groupe appartient le verbe ${dict} ?`,
  prompt: dict,
  choices: [GROUP_LABEL[1], GROUP_LABEL[2], GROUP_LABEL[3]],
  correction: { acceptedAnswers: [GROUP_LABEL[group]], explanation, rule: "Certains verbes en -る appartiennent au 1er groupe : かえる, おわる, ある." },
  conceptIds: [group === 3 ? "l06-irregular" : group === 1 ? "l06-group1" : "l06-group2"],
  difficulty: 3,
  source: pdf([33], "L6-4", "Classement des verbes du tableau de grammaire"),
  usage: "both",
}));

/** PDF p34 exercise 1: particles + answers from the Martin / Hayashi dialogue. */
const DIALOGUE_FILL: [n: number, template: string, blanks: string[], answer: string, answerPattern: string][] = [
  [1, "マルタンさんは、なんじ{{0}} おきますか。", ["に"], "６じに おきます。", "[(まいあさ)(、)ろくじに|ろくじに](おきます)"],
  [2, "マルタンさんは、なんじ{{0}} あさごはん{{1}} たべますか。", ["に", "を"], "７じに たべます。", "[しちじ|ななじ]に(あさごはんを)(たべます)"],
  [
    3,
    "マルタンさんは、なんじ{{0}} かいしゃ{{1}} いきますか。",
    ["に", "へ"],
    "８じはんに いきます。",
    "(まいにち)(、)はちじ[はん|さんじゅっぷん]に(かいしゃへ)(いきます)",
  ],
  [4, "マルタンさんの ひるやすみは、なんじ{{0}} なんじ{{1}} ですか。", ["から", "まで"], "１２じから ごご１じまでです。", "じゅうにじから(ごご)いちじまでです"],
  [5, "マルタンさんの、しごと{{0}} なんじ{{1}} おわりますか。", ["は", "に"], "ごご５じに おわります。", "(ごご)ごじに(おわります)"],
  [6, "はやしさんは、なんじ{{0}} うち{{1}} かえりますか。", ["に", "へ"], "７じごろ かえります。", "[しちじ|ななじ]ごろ(に)(うちへ)(かえります)"],
];

const dialogueFillExercises: ExerciseDraft[] = DIALOGUE_FILL.flatMap(([n, template, blanks, answer, answerPattern]): ExerciseDraft[] => [
  {
    id: `l06-ex-5-1-${n}`,
    type: "fill",
    instruction: "Mettez les bonnes postpositions entre parenthèses.",
    template,
    blanks: blanks.map((b) => ({ accepted: [b], choices: ["に", "を", "へ", "は", "から", "まで"] })),
    correction: {
      acceptedAnswers: [blanks.join(" / ")],
      explanation: "に : moment précis ; を : complément d'objet direct ; へ : destination ; から / まで : début et fin ; は : thème.",
    },
    conceptIds: ["l06-particles"],
    difficulty: 2,
    source: pdf([34], "L6-5-ex1", `Item ${n} (postpositions)`),
    usage: "both",
  },
  {
    id: `l06-ex-5-1-${n}-answer`,
    type: "text",
    answerKind: "japanese",
    open: false,
    instruction: "Répondez à la question en vous appuyant sur le dialogue « なんじに かいしゃへ いきますか ».",
    prompt: template.replace(/\{\{\d\}\}/g, (m) => blanks[Number(m[2])]),
    correction: { acceptedAnswers: [answerPattern], explanation: `D'après le dialogue : ${answer}` },
    conceptIds: ["l06-ni-time"],
    difficulty: 2,
    source: pdf([34, 32], "L6-5-ex1", `Item ${n} (réponse)`),
    usage: "both",
  },
]);

/** PDF p35 exercise 5. */
const SATOU_DRAWINGS = [["alarm"], ["walking", "office"], ["office-worker", "telephone"], ["house"], ["open-book", "night"], ["bed"]];
const SATOU_CLOCKS = ["6:00", "8:00", "9:00", "10:00", undefined, "12:00"];

const satouTile = (i: number) => tile(SATOU_DRAWINGS[i], undefined, undefined, { n: i + 1, clock: SATOU_CLOCKS[i] });

const PICTURES: [n: number, template: string, verb: string, french: string][] = [
  [1, "あさ６じに{{0}}。", "おきます", "se lever"],
  [2, "８じに かいしゃへ{{0}}。", "いきます", "aller"],
  [3, "９じから、７じまで しごとを{{0}}。", "します", "faire"],
  [4, "１０じごろ うちへ{{0}}。", "かえります", "rentrer"],
  [5, "よる、ほんを{{0}}。", "よみます", "lire"],
  [6, "１２じに{{0}}。", "ねます", "se coucher"],
];

const pictureExercises: ExerciseDraft[] = PICTURES.map(([n, template, verb, french]) => ({
  id: `l06-ex-5-5-${n}`,
  type: "fill",
  instruction: "Regardez l'image et complétez avec le verbe qui convient (forme -masu).",
  illustration: tiles(`Image ${n} de la journée de M. Satô.`, [satouTile(n - 1)], [35], "row"),
  template,
  blanks: [{ accepted: [verb] }],
  correction: { acceptedAnswers: [verb], explanation: `Image ${n} : ${french} → ${verb}.` },
  conceptIds: ["l06-masu-present", "l06-daily-verbs"],
  difficulty: 1,
  source: pdf([35], "L6-5-ex5", `Item ${n}`),
  usage: "both",
}));

const exercises = forLesson(L, [
  ...scheduleExercises,
  ...dialogueFillExercises,
  ...masuExercises,
  ...groupExercises,
  ...pictureExercises,
  {
    id: "l06-ex-objective-particles",
    type: "fill",
    instruction: "Complétez avec を, へ ou に.",
    template: "あさごはん{{0}} たべます。／かいしゃ{{1}} いきます。／６じ{{2}} おきます。",
    blanks: [
      { accepted: ["を"], choices: ["を", "へ", "に"] },
      { accepted: ["へ"], choices: ["を", "へ", "に"] },
      { accepted: ["に"], choices: ["を", "へ", "に"] },
    ],
    correction: {
      acceptedAnswers: ["を / へ / に"],
      explanation: "C.O.D. + を + verbe ; lieu + へ + verbe ; temps + に + verbe.",
      rule: "を : complément d'objet ; へ (prononcé « e ») : destination ; に : moment.",
    },
    conceptIds: ["l06-particles"],
    difficulty: 1,
    source: pdf([29], "L6-1", "Tableau-objectif transformé en texte à trous"),
    usage: "both",
  },
  {
    id: "l06-ex-tr-1",
    type: "text",
    answerKind: "japanese",
    open: false,
    instruction: "Traduisez en japonais : « J'écoute de la musique. »",
    correction: { acceptedAnswers: ["(わたしは)おんがくをききます"], explanation: "おんがくを ききます。" },
    conceptIds: ["l06-daily-verbs", "l06-particles"],
    difficulty: 1,
    source: pdf([30], "L6-1-phrases"),
    usage: "both",
  },
  {
    id: "l06-ex-tr-2",
    type: "text",
    answerKind: "japanese",
    open: false,
    instruction: "Traduisez en japonais : « Je vais à l'école. »",
    correction: {
      acceptedAnswers: ["(わたしは)がっこうへいきます", "(わたしは)がっこうにいきます"],
      explanation: "がっこうへ いきます。 (へ indique la destination ; に est aussi correct en japonais courant.)",
    },
    conceptIds: ["l06-particles", "l06-daily-verbs"],
    difficulty: 1,
    source: pdf([30], "L6-1-phrases"),
    usage: "both",
  },
  {
    id: "l06-ex-tr-3",
    type: "text",
    answerKind: "french",
    open: true,
    instruction: "Traduisez en français.",
    prompt: "まいばん、テレビを みます。",
    audio: "まいばん、テレビをみます。",
    correction: {
      acceptedAnswers: ["([tous les soirs|chaque soir]) je regarde la [télé|télévision]", "je regarde la [télé|télévision] [tous les soirs|chaque soir]"],
      explanation: "まいばん = chaque soir ; テレビを みます = je regarde la télévision.",
    },
    conceptIds: ["l06-daily-verbs"],
    difficulty: 2,
    source: supp(),
    usage: "both",
  },
  {
    id: "l06-ex-order-1",
    type: "order",
    instruction: "Remettez dans l'ordre : « Chaque matin, je me lève à 6 heures. »",
    tokens: ["まいあさ", "６じに", "おきます"],
    correction: { acceptedAnswers: ["まいあさ ６じに おきます"], explanation: "まいあさ、６じに おきます。 Le verbe vient toujours à la fin." },
    conceptIds: ["l06-ni-time"],
    difficulty: 1,
    source: pdf([32], "L6-3"),
    usage: "both",
  },
  {
    id: "l06-ex-goro",
    type: "choice",
    instruction: "« Je mange vers midi et demi » se dit :",
    choices: ["１２じはん ごろ たべます。", "１２じはん から たべます。", "１２じはん まで たべます。"],
    correction: { acceptedAnswers: ["１２じはん ごろ たべます。"], explanation: "ごろ = vers (pour l'heure)." },
    conceptIds: ["l06-goro-notion"],
    difficulty: 1,
    source: pdf([32], "L6-3"),
    usage: "both",
  },
  {
    id: "l06-ex-5-3",
    type: "text",
    answerKind: "japanese",
    open: true,
    instruction: "Racontez votre journée en une phrase (heure + activité). Exemple : わたしは、７じに おきます。",
    correction: {
      acceptedAnswers: ["*ます"],
      explanation:
        "Toute phrase terminée par un verbe en -ます est acceptée ; vérifiez vous-même les postpositions (に pour l'heure, を pour l'objet, へ pour la destination).",
    },
    conceptIds: ["l06-masu-present"],
    difficulty: 2,
    source: pdf([34], "L6-5-ex3", "Production libre"),
    usage: "practice",
  },
  {
    id: "l06-ex-5-4",
    type: "text",
    answerKind: "japanese",
    open: true,
    instruction: "Posez une question sur la journée de quelqu'un. Exemple : なんじに おきますか。",
    correction: { acceptedAnswers: ["*ますか"], explanation: "Toute question en -ますか est acceptée (ex. なんじに ねますか。)." },
    conceptIds: ["l06-masu-present"],
    difficulty: 2,
    source: pdf([34], "L6-5-ex4", "Production libre"),
    usage: "practice",
  },
  // Exam-only
  {
    id: "l06-ex-exam-tr",
    type: "text",
    answerKind: "japanese",
    open: false,
    instruction: "Traduisez : « Je bois du thé à 4 heures. » (thé = おちゃ)",
    correction: { acceptedAnswers: ["(わたしは)よじにおちゃをのみます"], explanation: "よじに おちゃを のみます。 (4 h = よじ)" },
    conceptIds: ["l06-ni-time", "l06-particles"],
    difficulty: 2,
    source: supp("Application nouvelle"),
    usage: "exam",
  },
  {
    id: "l06-ex-exam-masu",
    type: "text",
    answerKind: "japanese",
    open: false,
    instruction: "Donnez la forme en -masu de おきる (se lever).",
    prompt: "おきる",
    correction: { acceptedAnswers: ["おきます"], explanation: "Verbe du 2e groupe : おきる → おきます." },
    conceptIds: ["l06-group2"],
    difficulty: 1,
    source: pdf([33], "L6-4"),
    usage: "exam",
  },
  {
    id: "l06-ex-exam-question",
    type: "text",
    answerKind: "japanese",
    open: false,
    instruction: "Posez la question : « À quelle heure rentrez-vous à la maison ? »",
    correction: { acceptedAnswers: ["(あなたは)(、)なんじに[うちへ|うちに]かえりますか"], explanation: "なんじに うちへ かえりますか。" },
    conceptIds: ["l06-ni-time", "l06-particles"],
    difficulty: 3,
    source: supp("Application nouvelle"),
    usage: "exam",
  },
]);

export const lecon06: LessonModuleInput = {
  lesson: {
    id: L,
    order: 7,
    number: 6,
    title: "Verbes de la vie quotidienne",
    japaneseTitle: "６じに おきます",
    description: "Le présent des verbes (-ます), les postpositions を, へ, に ; les deux groupes de verbes.",
    status: "available",
    objectives: [
      "Construire des phrases verbales : objet + を, lieu + へ, temps + に.",
      "Raconter sa journée (おきます, たべます, いきます…).",
      "Passer de la forme du dictionnaire à la forme -masu (1er groupe, 2e groupe, irréguliers).",
      "Utiliser ごろ, まいあさ, まいにち, まいばん, そして.",
    ],
    prerequisiteIds: ["lecon-05"],
    sections: [
      {
        id: "objectif",
        kind: "table",
        title: "1. Objectif",
        columns: ["(C.O.D.) + を + verbe", "(lieu) + へ + verbe", "(temps) + に + verbe"],
        rows: [
          ["あさごはん を たべます。", "かいしゃ へ いきます。", "６じ に おきます。"],
          ["Je prends le petit-déjeuner.", "Je vais au bureau.", "Je me lève à 6 heures."],
        ],
        source: pdf([29]),
      },
      {
        id: "phrases",
        kind: "examples",
        title: "La journée en 12 phrases",
        items: [
          { japanese: "６じに おきます。", romaji: "6-ji ni okimasu.", french: "Je me lève à 6 heures." },
          { japanese: "あさごはんを たべます。", romaji: "Asagohan o tabemasu.", french: "Je prends le petit-déjeuner." },
          { japanese: "がっこうへ いきます。", romaji: "Gakkô e ikimasu.", french: "Je vais à l'école." },
          { japanese: "にほんごを はなします。", romaji: "Nihon-go o hanashimasu.", french: "Je parle le japonais." },
          { japanese: "でんわを します。", romaji: "Denwa o shimasu.", french: "Je téléphone." },
          { japanese: "コーヒーを のみます。", romaji: "Kôhî o nomimasu.", french: "Je prends un café." },
          { japanese: "おんがくを ききます。", romaji: "Ongaku o kikimasu.", french: "J'écoute de la musique." },
          { japanese: "ほんを よみます。", romaji: "Hon o yomimasu.", french: "Je lis un livre." },
          { japanese: "てがみを かきます。", romaji: "Tegami o kakimasu.", french: "J'écris une lettre." },
          { japanese: "テレビを みます。", romaji: "Terebi o mimasu.", french: "Je regarde la télé." },
          { japanese: "しゅくだいを します。", romaji: "Shukudai o shimasu.", french: "Je fais mes devoirs." },
          { japanese: "１０じに ねます。", romaji: "10-ji ni nemasu.", french: "Je me couche à 10 heures." },
        ],
        source: pdf([30]),
      },
      {
        id: "illustration-journee",
        kind: "illustration",
        title: "2. れんしゅう",
        illustration: tiles(
          "Les activités de l'exercice et leur heure.",
          SCHEDULE.map(([n, , , verb, french, from]) => tile(ACTIVITY_DRAWINGS[n - 1], verb, french, { clock: hhmm(from), n })),
          [31],
        ),
        source: pdf([31]),
      },
      {
        id: "exemple",
        kind: "dialogue",
        title: "れい : exemple",
        lines: [
          { speaker: "Q", japanese: "なんじに おきますか。", romaji: "Nan-ji ni okimasu ka.", french: "À quelle heure vous levez-vous ?" },
          { speaker: "R", japanese: "７じはんに おきます。", romaji: "7 ji han ni okimasu.", french: "Je me lève à 7 h 30." },
        ],
        source: pdf([31]),
      },
      {
        id: "vocabulaire",
        kind: "vocabulary",
        title: "3. たんご : vocabulaire",
        vocabularyIds: [
          "l06-maiasa",
          "l06-mainichi",
          "l06-maiban",
          "l06-asagohan",
          "l06-hirugohan",
          "l06-bangohan",
          "l06-ni",
          "l06-o",
          "l06-e",
          "l06-okimasu",
          "l06-tabemasu",
          "l06-ikimasu",
          "l06-kaerimasu",
          "l06-owarimasu",
          "l06-soshite",
          "l06-goro",
          "l06-uchi",
        ],
        source: pdf([32]),
      },
      {
        id: "dialogue",
        kind: "dialogue",
        title: "なんじに かいしゃへ いきますか",
        lines: [
          {
            speaker: "はやし",
            japanese: "マルタンさんは、まいあさ、なんじに おきますか。",
            romaji: "Martin-san wa mai-asa nan-ji ni okimasu ka.",
            french: "M. Martin, à quelle heure vous levez-vous chaque matin ?",
          },
          {
            speaker: "マルタン",
            japanese: "まいあさ、６じに、おきます。そして、７じに あさごはんを たべます。",
            romaji: "Mai-asa 6 ji ni okimasu. Soshite, 7 ji ni asa-gohan o tabemasu.",
            french: "Chaque matin, je me lève à 6 h. Puis je prends le petit-déjeuner à 7 h.",
          },
          {
            speaker: "はやし",
            japanese: "なんじに かいしゃへ いきますか。",
            romaji: "Nan-ji ni kaisha e ikimasu ka.",
            french: "À quelle heure allez-vous au bureau ?",
          },
          {
            speaker: "マルタン",
            japanese: "まいにち、８じはんに かいしゃへ いきます。",
            romaji: "Mai-nichi, 8 ji han ni kaisha e ikimasu.",
            french: "Tous les jours, je vais au bureau à 8 h 30.",
          },
          {
            speaker: "はやし",
            japanese: "ひるやすみは、なんじから なんじまで ですか。",
            romaji: "Hiru-yasumi wa nan-ji kara nan-ji made desu ka.",
            french: "Votre pause-déjeuner, c'est de quelle heure à quelle heure ?",
          },
          { speaker: "マルタン", japanese: "１２じから ごご １じまで です。", romaji: "12 ji kara gogo 1 ji made desu.", french: "De midi à 13 h." },
          {
            speaker: "はやし",
            japanese: "ひるごはんを なんじに たべますか。",
            romaji: "Hiru-gohan o nan-ji ni tabemasu ka.",
            french: "À quelle heure déjeunez-vous ?",
          },
          { speaker: "マルタン", japanese: "１２じはん ごろ たべます。", romaji: "12 ji han goro tabemasu.", french: "Vers midi et demi." },
          {
            speaker: "はやし",
            japanese: "わたしの ひるやすみは、ごご１じから ２じまで です。しごとは、なんじに おわりますか。",
            romaji: "Watashi no hiru-yasumi wa gogo 1ji kara 2ji made desu. Shigoto wa nan-ji ni owarimasu ka.",
            french: "Ma pause-déjeuner est de 13 h à 14 h. À quelle heure finit votre travail ?",
          },
          {
            speaker: "マルタン",
            japanese: "ごご５じに おわります。はやしさんの しごとは、なんじに おわりますか。",
            romaji: "Gogo 5 ji ni owarimasu. Hayashi-san no shigoto wa nan-ji ni owarimasu ka.",
            french: "Il finit à 17 h. Et le vôtre, M. Hayashi ?",
          },
          {
            speaker: "はやし",
            japanese: "ごご６じ ごろ おわります。そして、７じごろ うちへ かえります。まいばん、７じはん ごろ ばんごはんを たべます。",
            romaji: "Gogo 6 ji goro owarimasu. Soshite, 7 ji goro uchi e kaerimasu. Mai-ban, 7 ji han goro ban-gohan o tabemasu.",
            french: "Il finit vers 18 h. Puis je rentre à la maison vers 19 h. Chaque soir, je dîne vers 19 h 30.",
          },
        ],
        source: pdf([32]),
      },
      {
        id: "moments",
        kind: "table",
        title: "4. ぶんぽう : les moments de la journée",
        columns: ["Kana", "Romaji", "Sens"],
        rows: [
          ["あさ", "asa", "matin"],
          ["ひる", "hiru", "midi, l'après-midi"],
          ["ばん／よる", "ban / yoru", "soir / nuit"],
        ],
        source: pdf([33]),
      },
      {
        id: "groupes",
        kind: "grammar",
        title: "Les deux groupes de verbes",
        rules: [
          "Les verbes se divisent en deux groupes : 1er groupe (terminés par う -u), 2e groupe (terminés par る -ru).",
          "2e groupe : on remplace る par ます (たべる → たべます).",
          "1er groupe : la dernière syllabe passe de la colonne -u à la colonne -i, puis on ajoute ます (かく → かきます, はなす → はなします, のむ → のみます, まつ → まちます).",
          "Attention : かえる, おわる et ある se terminent par る mais appartiennent au 1er groupe (かえります, おわります, あります).",
          "Irréguliers : だ → です ; くる → きます ; する → します.",
        ],
        examples: [],
        source: pdf([33]),
      },
      {
        id: "tableau-verbes",
        kind: "table",
        title: "Forme du dictionnaire et forme en -masu",
        columns: ["Dictionnaire", "-masu", "Sens", "Groupe"],
        rows: VERBS.map(([dict, masu, group, fr]) => [dict, masu, fr, GROUP_LABEL[group]]).concat([["おきる", "おきます", "se lever", GROUP_LABEL[2]]]),
        source: pdf([33]),
      },
      {
        id: "colonnes",
        kind: "table",
        title: "Pourquoi かく → かきます ?",
        caption: "Dans le tableau des kana, la syllabe finale monte de la ligne -u à la ligne -i.",
        columns: ["Colonne", "-a", "-i", "-u", "-e", "-o"],
        rows: [
          ["か", "か", "き", "く", "け", "こ"],
          ["さ", "さ", "し", "す", "せ", "そ"],
          ["ま", "ま", "み", "む", "め", "も"],
          ["た", "た", "ち", "つ", "て", "と"],
        ],
        source: pdf([33]),
      },
      {
        id: "satou",
        kind: "illustration",
        title: "5. La journée de M. Satô",
        illustration: tiles(
          "Six images de la journée de M. Satô : lever à 6 h, départ au bureau, travail, retour à la maison, lecture le soir, coucher à minuit.",
          PICTURES.map((_, i) => satouTile(i)),
          [35],
        ),
        source: pdf([35]),
      },
      {
        id: "annotations",
        kind: "note",
        title: "Annotations manuscrites",
        tone: "info",
        text: "Les pages 34 et 35 portent des réponses manuscrites d'un élève, dont une erreur (ある noté au 2e groupe) : elles ne sont pas reprises.",
        source: pdf([34, 35]),
      },
    ],
    vocabularyIds: [],
    exerciseIds: exercises.map((e) => e.id),
    examId: "l06-exam",
    source: pdf([29, 30, 31, 32, 33, 34, 35]),
  },
  vocabulary: [
    ...(
      [
        ["maiasa", "まいあさ", "mai-asa", "chaque matin", "毎朝"],
        ["mainichi", "まいにち", "mai-nichi", "chaque jour", "毎日"],
        ["maiban", "まいばん", "mai-ban", "chaque soir", "毎晩"],
        ["asagohan", "あさごはん", "asa-gohan", "petit-déjeuner", "朝ご飯"],
        ["hirugohan", "ひるごはん", "hiru-gohan", "déjeuner", "昼ご飯"],
        ["bangohan", "ばんごはん", "ban-gohan", "dîner", "晩ご飯"],
        ["ni", "に", "ni", "postposition pour le temps", undefined],
        ["o", "を", "o", "postposition du complément d'objet direct", undefined],
        ["e", "へ", "e", "postposition de destination", undefined],
        ["okimasu", "おきます", "okimasu", "se lever", "起きます"],
        ["tabemasu", "たべます", "tabemasu", "manger", "食べます"],
        ["ikimasu", "いきます", "ikimasu", "aller", "行きます"],
        ["kaerimasu", "かえります", "kaerimasu", "rentrer, retourner", "帰ります"],
        ["owarimasu", "おわります", "owarimasu", "se terminer", "終わります"],
        ["soshite", "そして", "soshite", "puis, ensuite", undefined],
        ["goro", "ごろ", "goro", "vers (pour l'heure)", undefined],
        ["uchi", "うち", "uchi", "maison", "家"],
        ["kaisha", "かいしゃ", "kaisha", "bureau, société", "会社"],
        ["hanashimasu", "はなします", "hanashimasu", "parler", "話します"],
        ["nomimasu", "のみます", "nomimasu", "boire", "飲みます"],
        ["kikimasu", "ききます", "kikimasu", "écouter", "聞きます"],
        ["yomimasu", "よみます", "yomimasu", "lire", "読みます"],
        ["kakimasu", "かきます", "kakimasu", "écrire", "書きます"],
        ["mimasu", "みます", "mimasu", "regarder", "見ます"],
        ["shimasu", "します", "shimasu", "faire", undefined],
        ["nemasu", "ねます", "nemasu", "se coucher, dormir", "寝ます"],
        ["kohii", "コーヒー", "kôhî", "café", undefined],
        ["ongaku", "おんがく", "ongaku", "musique", "音楽"],
        ["tegami", "てがみ", "tegami", "lettre", "手紙"],
        ["terebi", "テレビ", "terebi", "télévision", undefined],
        ["shukudai", "しゅくだい", "shukudai", "devoirs", "宿題"],
        ["asa", "あさ", "asa", "matin", "朝"],
        ["hiru", "ひる", "hiru", "midi, après-midi", "昼"],
        ["yoru", "よる", "yoru", "nuit", "夜"],
      ] as const
    ).map(([id, japanese, romaji, french, kanji]) => ({
      id: `l06-${id}`,
      japanese,
      reading: japanese,
      romaji,
      french,
      ...(kanji ? { kanji } : {}),
      lessonId: L,
      source: pdf([
        ["asa", "hiru", "yoru"].includes(id)
          ? 33
          : ["kaisha", "okimasu", "tabemasu", "asagohan"].includes(id)
            ? 29
            : [
                  "hanashimasu",
                  "nomimasu",
                  "kikimasu",
                  "yomimasu",
                  "kakimasu",
                  "mimasu",
                  "shimasu",
                  "nemasu",
                  "kohii",
                  "ongaku",
                  "tegami",
                  "terebi",
                  "shukudai",
                ].includes(id)
              ? 30
              : 32,
      ]),
    })),
  ],
  concepts: [
    { id: "l06-particles", lessonId: L, label: "を, へ, に avec les verbes", sectionId: "objectif" },
    { id: "l06-ni-time", lessonId: L, label: "(temps) に + verbe", sectionId: "objectif" },
    { id: "l06-kara-made", lessonId: L, label: "〜から〜まで + verbe", sectionId: "exemple" },
    { id: "l06-masu-present", lessonId: L, label: "Présent en -ます", sectionId: "phrases" },
    { id: "l06-daily-verbs", lessonId: L, label: "Verbes de la vie quotidienne", sectionId: "phrases" },
    { id: "l06-goro-notion", lessonId: L, label: "ごろ (vers)", sectionId: "vocabulaire" },
    { id: "l06-group1", lessonId: L, label: "Verbes du 1er groupe (-u → -i + ます)", sectionId: "groupes" },
    { id: "l06-group2", lessonId: L, label: "Verbes du 2e groupe (-る → -ます)", sectionId: "groupes" },
    { id: "l06-irregular", lessonId: L, label: "Verbes irréguliers (です, きます, します)", sectionId: "groupes" },
  ],
  exercises,
  exam: {
    id: "l06-exam",
    lessonId: L,
    questionIds: [
      "l06-ex-2-1",
      "l06-ex-2-5",
      "l06-ex-2-11",
      "l06-ex-2-3",
      "l06-ex-5-1-2",
      "l06-ex-5-1-3",
      "l06-ex-5-1-6",
      "l06-ex-5-2-1",
      "l06-ex-5-2-2",
      "l06-ex-5-2-8",
      "l06-ex-5-2-9",
      "l06-ex-5-2-18",
      "l06-ex-5-2-19",
      "l06-ex-group-2",
      "l06-ex-5-5-1",
      "l06-ex-5-5-4",
      "l06-ex-objective-particles",
      "l06-ex-tr-1",
      "l06-ex-goro",
      "l06-ex-exam-tr",
      "l06-ex-exam-masu",
      "l06-ex-exam-question",
    ],
    questionCount: 10,
  },
};
