import { numberReading } from "@/lib/japanese/numbers";
import { type ExerciseDraft, forLesson, type LessonModuleInput, pdf, supp, tile, tiles } from "../helpers";

const L = "lecon-03";

const OBJECTS: [string, string, string, string?][] = [
  ["ぼうし", "bôshi", "chapeau", "帽子"],
  ["めがね", "megane", "lunettes", "眼鏡"],
  ["ネクタイ", "nekutai", "cravate"],
  ["ハンカチ", "hankachi", "mouchoir"],
  ["スーツ", "sûtsu", "costume"],
  ["スーツケース", "sûtsu-kêsu", "valise"],
  ["かさ", "kasa", "parapluie", "傘"],
  ["ズボン", "zubon", "pantalon"],
  ["くつ", "kutsu", "chaussure", "靴"],
  ["ストッキング", "sutokkingu", "bas"],
  ["スカート", "sukâto", "jupe"],
  ["とけい", "tokei", "montre", "時計"],
  ["ベルト", "beruto", "ceinture"],
  ["セーター", "sêtâ", "pull-over"],
  ["ブローチ", "burôchi", "broche"],
  ["リボン", "ribon", "ruban"],
  ["でんわ", "denwa", "téléphone", "電話"],
  ["くるま", "kuruma", "voiture", "車"],
  ["はな", "hana", "fleur", "花"],
  ["かぎ", "kagi", "clé", "鍵"],
  ["しんぶん", "shinbun", "journal", "新聞"],
  ["まど", "mado", "fenêtre", "窓"],
  ["じしょ", "jisho", "dictionnaire", "辞書"],
];

/** Drawing of each object (none exists for the handkerchief and the belt: the word is shown alone). */
const OBJECT_DRAWINGS = [
  "top-hat",
  "glasses",
  "necktie",
  "",
  "suit",
  "luggage",
  "umbrella",
  "jeans",
  "shoe",
  "socks",
  "skirt",
  "watch",
  "",
  "coat",
  "gem",
  "ribbon",
  "telephone",
  "car",
  "flower",
  "key",
  "newspaper",
  "window",
  "dictionary",
];

const objectTile = (n: number) => tile(OBJECT_DRAWINGS[n - 1] ? [OBJECT_DRAWINGS[n - 1]] : [], OBJECTS[n - 1][0], OBJECTS[n - 1][2], { n });

const obj = (n: number) => OBJECTS[n - 1][0];
const objFr = (n: number) => OBJECTS[n - 1][2];

/** PDF p17 exercises 1–4: same four-step pattern as the example. */
function koSoADialogue(set: number, single: number, pairA: number, pairB: number): ExerciseDraft {
  return {
    id: `l03-ex-2-${set}`,
    type: "dialogue",
    instruction: "Dialoguez comme dans l'exemple.",
    illustration: tiles(`Objets ${single}, ${pairA}, ${pairB} et ${pairB + 1}.`, [single, pairA, pairB, pairB + 1].map(objectTile), [16, 17]),
    lines: [
      { speaker: "Q", japanese: "これは、なんですか。" },
      { speaker: "R", cue: `Répondez : c'est l'objet ${single} (${objFr(single)}).`, accepted: [`それは(、)${obj(single)}です`] },
      { speaker: "Q", japanese: "それは、なんですか。" },
      {
        speaker: "R",
        cue: `Répondez : ce sont les objets ${pairA} et ${pairB} (${objFr(pairA)}, ${objFr(pairB)}).`,
        accepted: [`これは(、)${obj(pairA)}と${obj(pairB)}です`],
      },
      {
        speaker: "Q",
        cue: `Demandez si les objets là-bas sont aussi ${objFr(pairA)} et ${objFr(pairB)}.`,
        accepted: [`あれも(、)${obj(pairA)}と${obj(pairB)}ですか`],
      },
      {
        speaker: "R",
        cue: `Répondez : là-bas, ce sont ${objFr(pairB)} et ${objFr(pairB + 1)}.`,
        accepted: [`あれは(、)${obj(pairB)}と${obj(pairB + 1)}です`],
      },
    ],
    correction: {
      acceptedAnswers: [
        `それは、${obj(single)}です。／これは、${obj(pairA)}と${obj(pairB)}です。／あれも、${obj(pairA)}と${obj(pairB)}ですか。／あれは、${obj(pairB)}と${obj(pairB + 1)}です。`,
      ],
      explanation:
        "これ (près de moi) devient それ dans la bouche de l'interlocuteur, et inversement ; あれ désigne ce qui est loin des deux. と relie deux noms (« et ») ; も remplace は pour dire « aussi ».",
      rule: "これ・それ・あれ ; A と B = A et B ; も = aussi.",
    },
    conceptIds: ["l03-kosoado", "l03-to-mo"],
    difficulty: 2,
    source: pdf([17], "L3-2", `Exercice ${set}`),
    usage: "practice",
  };
}

const OWNERS_SCENE = tiles(
  "Mme Yoshida porte des lunettes de soleil et un parapluie ; le professeur tient un cartable ; M. Tanaka porte un sac de sport.",
  [
    tile(["woman", "sunglasses", "umbrella"], "よしださん", "lunettes de soleil, parapluie"),
    tile(["old-man", "briefcase"], "せんせい", "cartable (かばん)"),
    tile(["man", "backpack"], "たなかさん", "sac de sport (バッグ)"),
  ],
  [19],
);

const OWNER_ITEMS: [number, string, string, string, string][] = [
  // [item, object, French, wrongly asked owner, real owner]
  [1, "サングラス", "lunettes de soleil", "たなかさん", "よしださん"],
  [2, "かさ", "parapluie", "せんせい", "よしださん"],
  [3, "かばん", "cartable", "よしださん", "せんせい"],
  [4, "バッグ", "sac de sport", "たなかさん", "たなかさん"],
];

const ownerExercises: ExerciseDraft[] = OWNER_ITEMS.map(([n, object, fr, asked, owner]) => {
  const same = asked === owner;
  return {
    id: `l03-ex-4-${n}`,
    type: "dialogue",
    instruction: "Qui porte quoi ? Dialoguez comme dans l'exemple.",
    illustration: OWNERS_SCENE,
    glossary: [{ japanese: object, french: fr }],
    lines: same
      ? [
          { speaker: "A", japanese: `これは、${asked}の ${object}ですか。` },
          {
            speaker: "B",
            cue: `Répondez : oui, c'est celui de ${asked}.`,
            accepted: [`はい(、)[そうです|${asked}のです]`, `はい(、)そうです(。)${asked}のです`],
          },
        ]
      : [
          { speaker: "A", japanese: `これは、${asked}の ${object}ですか。` },
          { speaker: "B", cue: `Répondez que ce n'est pas celui de ${asked}.`, accepted: [`いいえ(、)${asked}の[ではありません|じゃありません]`] },
          { speaker: "A", cue: "Demandez à qui il est.", accepted: [`これは(、)だれの${object}ですか`, "だれのですか"] },
          { speaker: "B", cue: "Répondez en regardant l'illustration.", accepted: [`${owner}のです`, `(それは)${owner}の${object}です`] },
        ],
    correction: {
      acceptedAnswers: [same ? `はい、${asked}のです。` : `いいえ、${asked}のではありません。／これは、だれの${object}ですか。／${owner}のです。`],
      explanation: `D'après l'illustration, l'objet appartient à ${owner}. Après の, le nom peut être omis : ${owner}のです (« c'est celui de ${owner} »).`,
      rule: "だれの = de (à) qui ; X の (nom omis) = celui de X.",
    },
    conceptIds: ["l03-dare-no", "l03-possessive"],
    difficulty: 2,
    source: pdf([19], "L3-4", same ? `Item ${n} (réponse affirmative : le sac appartient bien à M. Tanaka)` : `Item ${n}`),
    usage: "both",
  };
});

const ORIGIN_ITEMS: [number, string, string, string[]][] = [
  [1, "チーズ", "fromage", ["フランス", "イタリア", "スペイン"]],
  [2, "ワイン", "vin", ["フランス", "イタリア", "スペイン"]],
  [3, "コンピューター", "ordinateur", ["ドイツ", "にほん"]],
  [4, "とけい", "montre", ["スイス", "にほん"]],
];

const originExercises: ExerciseDraft[] = ORIGIN_ITEMS.map(([n, object, fr, countries]) => {
  const demonstratives = ["それは", "これは", "あれは"];
  return {
    id: `l03-ex-5-${n}`,
    type: "dialogue",
    instruction: "Dites de quel pays vient chaque objet, comme dans l'exemple 2.",
    glossary: [{ japanese: object, french: fr }, ...(countries.includes("スイス") ? [{ japanese: "スイス", french: "Suisse" }] : [])],
    lines: [
      { speaker: "A", japanese: `これは、どこの ${object}ですか。` },
      ...countries.map((c, i) => ({
        speaker: "B",
        cue: `${i === 0 ? "Celui-ci" : i === 1 ? "Celui-là (près de vous)" : "Celui là-bas"} vient de : ${c}.`,
        accepted:
          i === 0
            ? [`${demonstratives[i]}(、)${c}の${object}です`, `${demonstratives[i]}(、)${c}のです`]
            : [`${demonstratives[i]}(、)${c}のです`, `${demonstratives[i]}(、)${c}の${object}です`],
      })),
    ],
    correction: {
      acceptedAnswers: countries.map((c, i) => `${demonstratives[i]}、${c}の${i === 0 ? ` ${object}` : ""}です。`),
      explanation: "どこの = de quel pays / de quel endroit. Pays + の : フランスの チーズ, ou フランスの (nom omis).",
    },
    conceptIds: ["l03-doko-no", "l03-kosoado"],
    difficulty: 2,
    source: pdf([20], "L3-5-ex2", `Item ${n}`),
    usage: "practice",
  };
});

const numberExercises: ExerciseDraft[] = [7, 14, 19, 0, 300, 4, 1000, 10000].map((n, i) => ({
  id: `l03-ex-num-${i + 1}`,
  type: "text",
  answerKind: "japanese",
  open: false,
  instruction: "Écrivez ce nombre en hiragana (ou en romaji).",
  prompt: n.toLocaleString("fr-FR"),
  correction: {
    acceptedAnswers: [numberReading(n)],
    explanation:
      n === 4 || n === 7 || n === 14 || n === 19 || n === 0
        ? "Ce nombre a deux lectures possibles dans le tableau du cours : les deux sont acceptées."
        : `${n.toLocaleString("fr-FR")} se lit ${numberReading(n)}.`,
  },
  conceptIds: ["l03-numbers"],
  difficulty: n >= 1000 ? 2 : 1,
  source: i < 6 ? pdf([20], "L3-5-sûji", "Tableau des nombres transformé en exercice") : supp("Nombres du tableau (p20)", [20]),
  usage: "both",
}));

const exercises = forLesson(L, [
  koSoADialogue(1, 5, 6, 7),
  koSoADialogue(2, 9, 10, 11),
  koSoADialogue(3, 13, 14, 15),
  koSoADialogue(4, 16, 17, 18),
  ...ownerExercises,
  ...originExercises,
  ...numberExercises,
  {
    id: "l03-ex-customs-particles",
    type: "fill",
    instruction: "Complétez les phrases du dialogue à la douane avec を, と ou も.",
    template: "スーツケース{{0}} あけて ください。／これは、したぎ{{1}} ネクタイ です。／あれ{{2}}、したぎ ですか。",
    blanks: [
      { accepted: ["を"], choices: ["を", "と", "も"] },
      { accepted: ["と"], choices: ["を", "と", "も"] },
      { accepted: ["も"], choices: ["を", "と", "も"] },
    ],
    correction: {
      acceptedAnswers: ["スーツケースを あけて ください。／これは、したぎと ネクタイ です。／あれも、したぎ ですか。"],
      explanation: "を marque le complément d'objet direct, と relie deux noms (« et »), も signifie « aussi » et remplace は.",
    },
    conceptIds: ["l03-to-mo", "l03-o-object"],
    difficulty: 2,
    source: pdf([18], "L3-3", "Phrases du dialogue transformées en texte à trous"),
    usage: "both",
  },
  {
    id: "l03-ex-kosoado-choice-1",
    type: "choice",
    instruction: "Votre interlocuteur tient un livre. Vous lui demandez ce que c'est :",
    choices: ["これは、なんですか。", "それは、なんですか。", "あれは、なんですか。", "どれは、なんですか。"],
    correction: {
      acceptedAnswers: ["それは、なんですか。"],
      explanation: "L'objet est près de l'interlocuteur : on utilise それ.",
      rule: "こ- près du locuteur ; そ- près de l'interlocuteur ; あ- loin des deux ; ど- question.",
    },
    conceptIds: ["l03-kosoado"],
    difficulty: 1,
    source: supp("Application du tableau こ・そ・あ・ど (p16)"),
    usage: "both",
  },
  {
    id: "l03-ex-kosoado-place",
    type: "fill",
    instruction: "Complétez le tableau des lieux.",
    template: "ici : {{0}} ／ là (près de vous) : {{1}} ／ là-bas : {{2}} ／ où ? : {{3}}",
    blanks: [{ accepted: ["ここ"] }, { accepted: ["そこ"] }, { accepted: ["あそこ"] }, { accepted: ["どこ"] }],
    correction: {
      acceptedAnswers: ["ここ ／ そこ ／ あそこ ／ どこ"],
      explanation: "Les lieux suivent les affixes こ・そ・あ・ど : ここ, そこ, あそこ, どこ.",
    },
    conceptIds: ["l03-kosoado"],
    difficulty: 1,
    source: pdf([16], "L3-1-table"),
    usage: "both",
  },
  {
    id: "l03-ex-dore",
    type: "choice",
    instruction: "Le douanier dit « あれも、したぎ ですか。 ». Vous ne voyez pas de quoi il parle. Que répondez-vous ?",
    choices: ["どれ ですか。", "どこ ですか。", "なん ですか。", "だれ ですか。"],
    correction: { acceptedAnswers: ["どれ ですか。"], explanation: "どれ = lequel (parmi des objets). C'est la réponse de Dupont dans le dialogue." },
    conceptIds: ["l03-kosoado"],
    difficulty: 2,
    source: pdf([18], "L3-3"),
    usage: "both",
  },
  {
    id: "l03-ex-tr-mine",
    type: "text",
    answerKind: "japanese",
    open: false,
    instruction: "Traduisez en japonais : « Non, ce n'est pas le mien. »",
    correction: {
      acceptedAnswers: ["いいえ(、)わたしの[ではありません|じゃありません]"],
      explanation: "いいえ、わたしの ではありません。 Le nom est omis après の.",
    },
    conceptIds: ["l03-possessive"],
    difficulty: 2,
    source: pdf([18], "L3-3", "Réplique du dialogue"),
    usage: "both",
  },
  {
    id: "l03-ex-order-whose",
    type: "order",
    instruction: "Remettez dans l'ordre : « À qui est cette montre-ci ? »",
    tokens: ["これは", "だれの", "とけい", "ですか"],
    correction: { acceptedAnswers: ["これは だれの とけい ですか"], explanation: "だれの + nom = « de qui »." },
    conceptIds: ["l03-dare-no"],
    difficulty: 1,
    source: supp(),
    usage: "both",
  },
  {
    id: "l03-ex-tr-ja-fr",
    type: "text",
    answerKind: "french",
    open: true,
    instruction: "Traduisez en français.",
    prompt: "あれは、イタリアの くるまです。",
    audio: "あれは、イタリアのくるまです。",
    correction: {
      acceptedAnswers: [
        "[ça|cela|celle-là|celle la] (là-bas) c'est une voiture italienne",
        "[ça|cela|c'] (là-bas) est une voiture italienne",
        "là-bas c'est une voiture italienne",
        "c'est une voiture italienne",
        "[ça|cela] (là-bas) c'est une voiture d'italie",
        "c'est une voiture d'italie",
      ],
      explanation: "あれ = cela (là-bas), イタリアの くるま = voiture d'Italie. → « Cela (là-bas), c'est une voiture italienne. »",
    },
    conceptIds: ["l03-doko-no", "l03-kosoado"],
    difficulty: 2,
    source: supp(),
    usage: "both",
  },
  // Exam-only
  {
    id: "l03-ex-exam-jisho",
    type: "text",
    answerKind: "japanese",
    open: false,
    instruction: "Votre interlocuteur tient un dictionnaire. Demandez-lui à qui il est.",
    correction: {
      acceptedAnswers: ["それは(、)だれのじしょですか"],
      explanation: "L'objet est près de l'interlocuteur → それ : それは、だれの じしょですか。",
    },
    conceptIds: ["l03-dare-no", "l03-kosoado"],
    difficulty: 2,
    source: supp("Application nouvelle"),
    usage: "exam",
  },
  {
    id: "l03-ex-exam-also",
    type: "text",
    answerKind: "japanese",
    open: false,
    instruction: "Traduisez : « Ceci aussi, c'est une clé. »",
    correction: { acceptedAnswers: ["これも(、)かぎです"], explanation: "も remplace は : これも かぎです。" },
    conceptIds: ["l03-to-mo"],
    difficulty: 2,
    source: supp("Application nouvelle"),
    usage: "exam",
  },
  {
    id: "l03-ex-exam-number",
    type: "text",
    answerKind: "japanese",
    open: false,
    instruction: "Écrivez ce nombre en hiragana : 100 000.",
    correction: { acceptedAnswers: [numberReading(100000)], explanation: "100 000 = じゅうまん (10 × まん)." },
    conceptIds: ["l03-numbers"],
    difficulty: 2,
    source: pdf([20], "L3-5-sûji"),
    usage: "exam",
  },
]);

export const lecon03: LessonModuleInput = {
  lesson: {
    id: L,
    order: 4,
    number: 3,
    title: "Pronoms démonstratifs et possessifs",
    japaneseTitle: "これ・それ・あれ・どれ",
    description: "Désigner les objets (これ, それ, あれ, どれ), dire à qui ils sont, compter jusqu'à un million.",
    status: "available",
    objectives: [
      "Choisir entre こ-, そ-, あ- et ど- selon la position de l'objet.",
      "Nommer les objets du quotidien et relier deux noms avec と ; dire « aussi » avec も.",
      "Demander et indiquer le propriétaire (だれの, わたしの) et l'origine (どこの).",
      "Lire les nombres de 0 à 20, puis 100, 1 000, 10 000…",
    ],
    prerequisiteIds: ["lecon-02"],
    sections: [
      {
        id: "illustration",
        kind: "illustration",
        title: "Les objets",
        illustration: tiles(
          "Objets 1 à 16 : vêtements et accessoires.",
          OBJECTS.slice(0, 16).map((_, i) => objectTile(i + 1)),
          [16],
        ),
        source: pdf([16]),
      },
      {
        id: "kosoado",
        kind: "table",
        title: "1. Les affixes こ・そ・あ・ど",
        columns: ["", "こ- (près du locuteur)", "そ- (près de l'interlocuteur)", "あ- (loin des deux)", "ど- (question)"],
        rows: [
          ["Chose", "これ kore : ceci", "それ sore : cela", "あれ are : cela, là-bas", "どれ dore : lequel ?"],
          ["Lieu", "ここ koko : ici", "そこ soko : là", "あそこ asoko : là-bas", "どこ doko : où ?"],
        ],
        source: pdf([16]),
      },
      {
        id: "objets",
        kind: "vocabulary",
        title: "2. Noms d'objets",
        vocabularyIds: OBJECTS.map((_, i) => `l03-obj-${i + 1}`),
        source: pdf([16, 17]),
      },
      {
        id: "illustration-2",
        kind: "illustration",
        title: "Objets 17 à 23",
        illustration: tiles(
          "Objets 17 à 23.",
          OBJECTS.slice(16).map((_, i) => objectTile(i + 17)),
          [17],
        ),
        source: pdf([17]),
      },
      {
        id: "exemple",
        kind: "dialogue",
        title: "れい : exemple",
        lines: [
          { speaker: "Q", japanese: "これは、なんですか。", romaji: "Kore wa nan desu ka.", french: "Ceci, qu'est-ce que c'est ?" },
          { speaker: "R", japanese: "それは、ぼうしです。", romaji: "Sore wa bôshi desu.", french: "C'est un chapeau." },
          { speaker: "Q", japanese: "それは、なんですか。", romaji: "Sore wa nan desu ka.", french: "Cela, qu'est-ce que c'est ?" },
          {
            speaker: "R",
            japanese: "これは、めがねとネクタイです。",
            romaji: "Kore wa megane to nekutai desu.",
            french: "Ce sont des lunettes et une cravate.",
          },
          {
            speaker: "Q",
            japanese: "あれも、めがねとネクタイですか。",
            romaji: "Are mo megane to nekutai desu ka.",
            french: "Ça là-bas aussi, ce sont des lunettes et une cravate ?",
          },
          {
            speaker: "R",
            japanese: "あれは、ネクタイとハンカチです。",
            romaji: "Are wa nekutai to hankachi desu.",
            french: "Ça là-bas, c'est une cravate et un mouchoir.",
          },
        ],
        source: pdf([17]),
      },
      {
        id: "vocabulaire-douane",
        kind: "vocabulary",
        title: "3. たんご : à la douane",
        vocabularyIds: [
          "l03-zeikanin",
          "l03-zeikan",
          "l03-de",
          "l03-o",
          "l03-aketekudasai",
          "l03-nan",
          "l03-tabako",
          "l03-uisukii",
          "l03-shitagi",
          "l03-hon",
          "l03-to",
          "l03-mo",
          "l03-soudesuka",
          "l03-arigatougozaimasu",
        ],
        source: pdf([18]),
      },
      {
        id: "particules",
        kind: "grammar",
        title: "Postpositions de la leçon",
        rules: [
          "を [o] : indique le complément d'objet direct (スーツケースを あけて ください).",
          "と [to] : « et », relie deux noms (したぎと ネクタイ).",
          "も [mo] : « aussi », se met à la place de は (あれも したぎですか).",
          "で [de] : « à, dans » (ぜいかんで : à la douane).",
        ],
        examples: [],
        source: pdf([18]),
      },
      {
        id: "dialogue",
        kind: "dialogue",
        title: "ぜいかんで : à la douane",
        lines: [
          {
            speaker: "ぜいかんいん",
            japanese: "こんにちは。スーツケースを あけて ください。",
            romaji: "Konnichiwa. Sûtsukêsu o akete kudasai.",
            french: "Bonjour. Ouvrez votre valise, s'il vous plaît.",
          },
          { speaker: "デュポン", japanese: "はい。", romaji: "Hai.", french: "Oui." },
          { speaker: "ぜいかんいん", japanese: "これは、なん ですか。", romaji: "Kore wa nan desu ka.", french: "Qu'est-ce que c'est ?" },
          { speaker: "デュポン", japanese: "それは、くつ です。", romaji: "Sore wa kutsu desu.", french: "Ce sont des chaussures." },
          { speaker: "ぜいかんいん", japanese: "それは。", romaji: "Sore wa.", french: "Et ça ?" },
          {
            speaker: "デュポン",
            japanese: "これは、したぎと ネクタイ です。",
            romaji: "Kore wa shitagi to nekutai desu.",
            french: "Ce sont des sous-vêtements et une cravate.",
          },
          {
            speaker: "ぜいかんいん",
            japanese: "あれも、したぎ ですか。",
            romaji: "Are mo shitagi desu ka.",
            french: "Ça là-bas aussi, ce sont des sous-vêtements ?",
          },
          { speaker: "デュポン", japanese: "どれ ですか。", romaji: "Dore desu ka.", french: "Lequel ?" },
          { speaker: "ぜいかんいん", japanese: "あれ です。", romaji: "Are desu.", french: "Celui-là." },
          {
            speaker: "デュポン",
            japanese: "あれは、ウイスキーと たばこ です。",
            romaji: "Are wa uisukî to tabako desu.",
            french: "Ce sont du whisky et des cigarettes.",
          },
          { speaker: "ぜいかんいん", japanese: "それは、あなたの ほんですか。", romaji: "Sore wa anata no hon desu ka.", french: "Est-ce votre livre ?" },
          {
            speaker: "デュポン",
            japanese: "いいえ、わたしの ではありません。",
            romaji: "Iie, watashi no dewa arimasen.",
            french: "Non, ce n'est pas le mien.",
          },
          {
            speaker: "ぜいかんいん",
            japanese: "そうですか。ありがとう ございます。",
            romaji: "Sô desu ka. Arigatô gozaimasu.",
            french: "Ah bon. Merci beaucoup.",
          },
        ],
        source: pdf([18]),
      },
      {
        id: "dare-no",
        kind: "grammar",
        title: "4. だれの : à qui ?",
        rules: ["だれ [dare] = qui ; だれの [dare no] = de (à) qui.", "Après の, on omet souvent le nom : せんせいの です = c'est celui du professeur."],
        examples: [
          { japanese: "これは、よしださんの くつですか。", romaji: "Kore wa Yoshida-san no kutsu desu ka.", french: "Est-ce la chaussure de Mme Yoshida ?" },
          {
            japanese: "いいえ、よしださんの ではありません。",
            romaji: "Iie, Yoshida-san no dewa arimasen.",
            french: "Non, ce n'est pas celle de Mme Yoshida.",
          },
          { japanese: "これは、だれの くつですか。", romaji: "Kore wa dare no kutsu desu ka.", french: "À qui est cette chaussure ?" },
          { japanese: "せんせいの です。", romaji: "Sensei no desu.", french: "C'est celle du professeur." },
        ],
        source: pdf([19]),
      },
      {
        id: "illustration-proprietaires",
        kind: "illustration",
        title: "Qui porte quoi ?",
        illustration: OWNERS_SCENE,
        source: pdf([19]),
      },
      {
        id: "doko-no",
        kind: "grammar",
        title: "どこの : de quel pays ?",
        rules: ["どこの + nom = (objet) de quel pays / de quel endroit ?"],
        examples: [
          { japanese: "これは、どこの くるまですか。", romaji: "Kore wa doko no kuruma desu ka.", french: "De quel pays est cette voiture ?" },
          { japanese: "それは、にほんの くるまです。", romaji: "Sore wa Nihon no kuruma desu.", french: "C'est une voiture japonaise." },
          { japanese: "これは、イギリスの です。", romaji: "Kore wa Igirisu no desu.", french: "Celle-ci est anglaise." },
          { japanese: "あれは、アメリカの です。", romaji: "Are wa Amerika no desu.", french: "Celle-là-bas est américaine." },
        ],
        source: pdf([20]),
      },
      {
        id: "nombres",
        kind: "table",
        title: "5. すうじ : les nombres",
        columns: ["Chiffre", "Lecture"],
        rows: [
          ["0", "ゼロ／れい"],
          ["1", "いち"],
          ["2", "に"],
          ["3", "さん"],
          ["4", "し／よん"],
          ["5", "ご"],
          ["6", "ろく"],
          ["7", "しち／なな"],
          ["8", "はち"],
          ["9", "く／きゅう"],
          ["10", "じゅう"],
          ["11", "じゅういち"],
          ["12", "じゅうに"],
          ["13", "じゅうさん"],
          ["14", "じゅうし／じゅうよん"],
          ["15", "じゅうご"],
          ["16", "じゅうろく"],
          ["17", "じゅうしち／じゅうなな"],
          ["18", "じゅうはち"],
          ["19", "じゅうく／じゅうきゅう"],
          ["20", "にじゅう"],
          ["100", "ひゃく"],
          ["1 000", "せん"],
          ["10 000", "まん"],
          ["100 000", "じゅうまん"],
          ["1 000 000", "ひゃくまん"],
        ],
        source: pdf([20]),
      },
    ],
    vocabularyIds: [],
    exerciseIds: exercises.map((e) => e.id),
    examId: "l03-exam",
    source: pdf([16, 17, 18, 19, 20]),
  },
  vocabulary: [
    ...OBJECTS.map(([japanese, romaji, french, kanji], i) => ({
      id: `l03-obj-${i + 1}`,
      japanese,
      reading: japanese,
      romaji,
      french,
      ...(kanji ? { kanji } : {}),
      lessonId: L,
      category: "objet",
      source: pdf([i < 16 ? 16 : 17]),
    })),
    ...(
      [
        ["zeikanin", "ぜいかんいん", "zeikan-in", "douanier"],
        ["zeikan", "ぜいかん", "zeikan", "la douane"],
        ["de", "で", "de", "postposition « à, dans »"],
        ["o", "を", "o", "postposition du complément d'objet direct"],
        ["aketekudasai", "あけてください", "akete kudasai", "ouvrez, s'il vous plaît"],
        ["nan", "なん", "nan", "(qu'est-ce) que, quoi ?"],
        ["tabako", "たばこ", "tabako", "cigarettes"],
        ["uisukii", "ウイスキー", "uisukî", "whisky"],
        ["shitagi", "したぎ", "shitagi", "sous-vêtements"],
        ["hon", "ほん", "hon", "livre"],
        ["to", "と", "to", "postposition « et »"],
        ["mo", "も", "mo", "postposition « aussi »"],
        ["soudesuka", "そうですか", "sô desu ka", "ah bon !"],
        ["arigatougozaimasu", "ありがとうございます", "arigatô gozaimasu", "merci beaucoup"],
        ["dare", "だれ", "dare", "qui"],
      ] as const
    ).map(([id, japanese, romaji, french]) => ({
      id: `l03-${id}`,
      japanese,
      reading: japanese,
      romaji,
      french,
      ...(id === "hon" ? { kanji: "本" } : id === "zeikan" ? { kanji: "税関" } : {}),
      lessonId: L,
      source: pdf([id === "dare" ? 19 : 18]),
    })),
  ],
  concepts: [
    { id: "l03-kosoado", lessonId: L, label: "これ・それ・あれ・どれ / ここ・そこ・あそこ・どこ", sectionId: "kosoado" },
    { id: "l03-to-mo", lessonId: L, label: "と (et) et も (aussi)", sectionId: "particules" },
    { id: "l03-o-object", lessonId: L, label: "を (complément d'objet direct)", sectionId: "particules" },
    { id: "l03-dare-no", lessonId: L, label: "だれの (à qui ?)", sectionId: "dare-no" },
    { id: "l03-possessive", lessonId: L, label: "X の (nom omis) : le mien, celui de…", sectionId: "dare-no" },
    { id: "l03-doko-no", lessonId: L, label: "どこの (de quel pays ?)", sectionId: "doko-no" },
    { id: "l03-numbers", lessonId: L, label: "Nombres", sectionId: "nombres" },
  ],
  exercises,
  exam: {
    id: "l03-exam",
    lessonId: L,
    questionIds: [
      "l03-ex-4-1",
      "l03-ex-4-2",
      "l03-ex-4-3",
      "l03-ex-customs-particles",
      "l03-ex-kosoado-choice-1",
      "l03-ex-kosoado-place",
      "l03-ex-dore",
      "l03-ex-tr-mine",
      "l03-ex-order-whose",
      "l03-ex-tr-ja-fr",
      "l03-ex-num-1",
      "l03-ex-num-2",
      "l03-ex-num-5",
      "l03-ex-num-8",
      "l03-ex-exam-jisho",
      "l03-ex-exam-also",
      "l03-ex-exam-number",
    ],
    questionCount: 8,
  },
};
