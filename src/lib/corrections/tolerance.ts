import { expandPattern } from "./patterns";
import { stripPunctuation } from "@/lib/japanese/normalize";
import { katakanaToHiragana } from "@/lib/japanese/kana";

/**
 * Widens the accepted answers of a Japanese question so that natural ways of answering are not
 * rejected when the authored pattern only lists one of them:
 * - short or full answer: 「どようび」 as well as 「どようびです」, 「しちじです」 as well as 「しちじ」;
 * - topic of the question repeated: 「マルタンさんは ろくじに おきます」, 「いま しちじです」,
 *   with あなた answered by わたし;
 * - questions about a time (なんじ…ますか): the time alone, with に or with です
 *   (「はちじじゅっぷんです」 for 「なんじに あさごはんを たべますか」).
 * The demonstrative of the question (これ / それ / あれ) is never added, so the kosoado point stays graded.
 */

const PREDICATE = /(です|でした|ます|ました|ません|ませんでした|か)$/u;
const DEMONSTRATIVE = /^(これ|それ|あれ|どれ|この|その|あの|ここ|そこ|あそこ)/u;
const QUESTION_WORD = /(なん|なに|だれ|どこ|いつ|どれ|いくら)/u;
const TIME_QUESTION = /(なんじ|なんぷん|なんようび|なんにち|なんがつ|いつ)/u;
/** End of a time expression followed by に: 〜じに, 〜ふんに, 〜ぷんに, 〜はんに, 〜ごろに. */
const TIME_THEN_NI = /^(.*?(?:じ|ふん|ぷん|はん|ごろ|ようび|にち))に(?!じ)/u;

const MAX_EXTRA = 2048;

function topicPrefixes(prompt: string): string[] {
  const p = katakanaToHiragana(stripPunctuation(prompt));
  const prefixes = new Set<string>();
  if (p.startsWith("いま") || /^\d{1,2}\d{2}$/u.test(p)) prefixes.add("いま").add("いまは");
  const topic = /^(.+?)は/u.exec(p)?.[1];
  if (topic && topic.length <= 16 && !DEMONSTRATIVE.test(topic) && !QUESTION_WORD.test(topic)) {
    const answerTopic = topic.replace(/^あなた/u, "わたし");
    prefixes.add(`${answerTopic}は`);
    // 「マルタンさんの、しごとは」: the learner may keep only the owner.
    if (answerTopic.endsWith("さん") || answerTopic.endsWith("さんの")) prefixes.add(`${answerTopic.replace(/の$/u, "")}は`);
  }
  return [...prefixes];
}

function bodies(variant: string, question: boolean, timeQuestion: boolean): string[] {
  const v = stripPunctuation(variant);
  const out = new Set([v]);
  if (v.endsWith("ですか") || v.endsWith("ますか") || v.includes("*")) return [...out];
  // The copula can only be left out when answering a question: in a translation it is what is graded.
  if (question && v.endsWith("です")) out.add(v.slice(0, -2));
  else if (question && v.endsWith("でした")) out.add(v.slice(0, -3));
  else if (!PREDICATE.test(v)) out.add(`${v}です`);
  if (timeQuestion && /ます$/u.test(v)) {
    const until = v.lastIndexOf("まで");
    const core = until > 0 ? v.slice(0, until + 2) : TIME_THEN_NI.exec(v)?.[1];
    if (core) {
      out.add(core).add(`${core}です`);
      if (until <= 0) out.add(`${core}に`);
    }
  }
  return [...out].filter(Boolean);
}

/** Extra concrete answers to accept, on top of the authored patterns. */
export function widenJapaneseAnswers(patterns: string[], prompt?: string): string[] {
  const question = prompt ? /か$/u.test(stripPunctuation(prompt)) : false;
  const timeQuestion = question && TIME_QUESTION.test(prompt ?? "");
  const prefixes = prompt && (question || /^\d{1,2}:\d{2}$/u.test(prompt.trim())) ? topicPrefixes(prompt) : [];
  const extra = new Set<string>();
  for (const pattern of patterns) {
    for (const variant of expandPattern(pattern)) {
      for (const body of bodies(variant, question, timeQuestion)) {
        extra.add(body);
        for (const prefix of prefixes) if (!body.startsWith(prefix)) extra.add(prefix + body);
        if (extra.size >= MAX_EXTRA) return [...extra];
      }
    }
  }
  return [...extra];
}
