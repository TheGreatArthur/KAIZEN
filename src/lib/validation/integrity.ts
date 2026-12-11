import type { Exercise, LessonModule, SourceReference } from "@/types/content";

export interface IntegrityIssue {
  code:
    | "duplicate-id"
    | "exercise-without-lesson"
    | "broken-reference"
    | "lesson-without-exam"
    | "missing-answer"
    | "unreferenced-content"
    | "invalid-pattern"
    | "invalid-exam";
  id: string;
  message: string;
}

/** Checks that a pattern only uses `|` inside balanced `[…]` and has balanced `(…)`. */
export function patternSyntaxError(pattern: string): string | null {
  const stack: string[] = [];
  for (const c of pattern) {
    if (c === "(" || c === "[") stack.push(c);
    else if (c === ")" || c === "]") {
      const open = stack.pop();
      if ((c === ")" && open !== "(") || (c === "]" && open !== "[")) return `parenthèse « ${c} » non appariée`;
    } else if (c === "|" && stack[stack.length - 1] !== "[") return "« | » hors d'un groupe […]";
  }
  return stack.length ? "groupe non fermé" : null;
}

function answerPatterns(e: Exercise): string[] {
  const own = e.correction.acceptedAnswers;
  switch (e.type) {
    case "text":
      return own;
    case "fill":
      return e.blanks.flatMap((b) => b.accepted);
    case "dialogue":
      return e.lines.flatMap((l) => ("accepted" in l ? l.accepted : []));
    default:
      return [];
  }
}

/**
 * Integrity checks of the content registry: everything an author can get wrong
 * without breaking the Zod schemas (references, duplicates, orphan content…).
 * `knownCharacterIds` lets handwriting exercises be checked against the kana data.
 */
export function checkIntegrity(modules: LessonModule[], knownCharacterIds: ReadonlySet<string>): IntegrityIssue[] {
  const issues: IntegrityIssue[] = [];
  const add = (code: IntegrityIssue["code"], id: string, message: string) => issues.push({ code, id, message });

  const seen = new Map<string, string>();
  const register = (kind: string, id: string) => {
    const previous = seen.get(id);
    if (previous) add("duplicate-id", id, `identifiant déjà utilisé par un(e) ${previous}`);
    else seen.set(id, kind);
  };

  const lessonIds = new Set(modules.map((m) => m.lesson.id));
  const conceptIds = new Set(modules.flatMap((m) => m.concepts.map((c) => c.id)));
  const vocabIds = new Set(modules.flatMap((m) => m.vocabulary.map((v) => v.id)));

  for (const { lesson, vocabulary, concepts, exercises, exam } of modules) {
    register("leçon", lesson.id);
    lesson.sections.forEach((s) => register("section", `${lesson.id}#${s.id}`));
    vocabulary.forEach((v) => register("vocabulaire", v.id));
    concepts.forEach((c) => register("notion", c.id));
    exercises.forEach((e) => register("exercice", e.id));
    if (exam) register("examen", exam.id);

    for (const p of lesson.prerequisiteIds)
      if (!lessonIds.has(p)) add("broken-reference", lesson.id, `prérequis inconnu ${p}`);

    const sectionIds = new Set(lesson.sections.map((s) => s.id));
    for (const c of concepts) {
      if (c.lessonId !== lesson.id) add("broken-reference", c.id, `notion rattachée à ${c.lessonId} dans ${lesson.id}`);
      if (c.sectionId && !sectionIds.has(c.sectionId)) add("broken-reference", c.id, `section inconnue ${c.sectionId}`);
    }
    for (const v of vocabulary)
      if (v.lessonId !== lesson.id) add("broken-reference", v.id, `vocabulaire rattaché à ${v.lessonId} dans ${lesson.id}`);

    const referencedVocab = new Set(lesson.vocabularyIds);
    for (const s of lesson.sections)
      if (s.kind === "vocabulary")
        for (const v of s.vocabularyIds) {
          referencedVocab.add(v);
          if (!vocabIds.has(v)) add("broken-reference", `${lesson.id}#${s.id}`, `vocabulaire inconnu ${v}`);
        }
    for (const v of lesson.vocabularyIds) if (!vocabIds.has(v)) add("broken-reference", lesson.id, `vocabulaire inconnu ${v}`);
    for (const v of vocabulary)
      if (!referencedVocab.has(v.id)) add("unreferenced-content", v.id, "vocabulaire affiché dans aucune section de la leçon");

    const listed = new Set(lesson.exerciseIds);
    const own = new Map(exercises.map((e) => [e.id, e]));
    for (const id of lesson.exerciseIds) if (!own.has(id)) add("broken-reference", lesson.id, `exercice inconnu ${id}`);

    for (const e of exercises) {
      if (!lessonIds.has(e.lessonId)) add("exercise-without-lesson", e.id, `leçon inconnue ${e.lessonId}`);
      else if (e.lessonId !== lesson.id) add("exercise-without-lesson", e.id, `déclaré dans ${lesson.id} mais rattaché à ${e.lessonId}`);
      if (!listed.has(e.id) && e.usage !== "exam") add("unreferenced-content", e.id, "exercice absent de lesson.exerciseIds");
      for (const c of e.conceptIds) if (!conceptIds.has(c)) add("broken-reference", e.id, `notion inconnue ${c}`);

      if (!e.correction.acceptedAnswers.some((a) => a.trim())) add("missing-answer", e.id, "aucune réponse attendue");
      if (!e.correction.explanation.trim()) add("missing-answer", e.id, "explication vide");
      if (e.type === "choice")
        for (const a of e.correction.acceptedAnswers)
          if (!e.choices.includes(a)) add("missing-answer", e.id, `réponse « ${a} » absente des choix`);
      if (e.type === "fill") {
        const blanks = [...e.template.matchAll(/\{\{(\d+)\}\}/g)].map((m) => Number(m[1]));
        if (blanks.length !== e.blanks.length || blanks.some((n) => n >= e.blanks.length))
          add("missing-answer", e.id, "le nombre de trous ne correspond pas au gabarit");
        e.blanks.forEach((b, i) => {
          if (b.choices && !b.accepted.some((a) => b.choices!.includes(a)))
            add("missing-answer", e.id, `trou ${i} : aucune réponse acceptée parmi les choix`);
        });
      }
      if (e.type === "match" && new Set(e.pairs.map((p) => p.left)).size !== e.pairs.length)
        add("invalid-pattern", e.id, "paires en double à gauche");
      if (e.type === "dialogue" && !e.lines.some((l) => "accepted" in l))
        add("missing-answer", e.id, "dialogue sans réplique à produire");
      if (e.type === "handwriting" && !knownCharacterIds.has(e.characterId))
        add("broken-reference", e.id, `caractère inconnu ${e.characterId}`);
      for (const p of answerPatterns(e)) {
        const err = patternSyntaxError(p);
        if (err) add("invalid-pattern", e.id, `${err} dans « ${p} »`);
      }
    }

    if (lesson.status === "available") {
      if (!exam || lesson.examId !== exam.id) add("lesson-without-exam", lesson.id, "leçon disponible sans micro-examen");
    } else if (lesson.examId) add("invalid-exam", lesson.id, "leçon manquante avec un examen déclaré");

    if (exam) {
      if (exam.lessonId !== lesson.id) add("invalid-exam", exam.id, `examen rattaché à ${exam.lessonId}`);
      const pool = exam.questionIds.map((id) => own.get(id));
      exam.questionIds.forEach((id, i) => {
        const e = pool[i];
        if (!e) add("broken-reference", exam.id, `question inconnue ou d'une autre leçon : ${id}`);
        else if (e.usage === "practice") add("invalid-exam", exam.id, `question réservée à l'entraînement : ${id}`);
      });
      if (new Set(exam.questionIds).size !== exam.questionIds.length) add("invalid-exam", exam.id, "question en double");
      if (exam.questionIds.length <= exam.questionCount)
        add("invalid-exam", exam.id, "réserve trop petite pour varier les questions entre deux tentatives");
      if (!pool.some((e) => e?.usage === "exam"))
        add("invalid-exam", exam.id, "aucune application nouvelle réservée à l'examen");
      for (const e of exercises)
        if (e.usage === "exam" && !exam.questionIds.includes(e.id))
          add("unreferenced-content", e.id, "exercice d'examen absent de la réserve");
    }
  }
  return issues;
}

export interface ManifestEntry {
  id: string;
  kind: "lesson" | "section" | "vocabulary" | "exercise" | "exam";
  lessonId: string;
  origin: SourceReference["origin"] | "generated";
  pages: number[];
  originalExerciseId?: string;
}

export interface SourceManifest {
  pdf: string;
  pageCount: number;
  lessons: {
    id: string;
    order: number;
    number: number | null;
    title: string;
    status: string;
    pages: number[];
    sections: number;
    vocabulary: number;
    exercises: { pdf: number; supplementary: number; generated: number };
    examId: string | null;
    examPool: number;
  }[];
  /** Physical pages of the PDF → content ids taken from them. */
  pages: Record<string, string[]>;
  /** Pages without any content in the app (documented in docs/PDF_COVERAGE.md). */
  uncoveredPages: number[];
  entries: ManifestEntry[];
}

/** Generated vocabulary exercises carry this note (see content/exercises/vocabulary.ts). */
const isGenerated = (e: Exercise) => e.id.startsWith("vocab-");

export function buildManifest(modules: LessonModule[], pageCount = 56): SourceManifest {
  const entries: ManifestEntry[] = [];
  const push = (id: string, kind: ManifestEntry["kind"], lessonId: string, source: SourceReference, generated = false) =>
    entries.push({
      id,
      kind,
      lessonId,
      origin: generated ? "generated" : source.origin,
      pages: source.pages,
      ...(source.originalExerciseId ? { originalExerciseId: source.originalExerciseId } : {}),
    });

  for (const { lesson, vocabulary, exercises, exam } of modules) {
    push(lesson.id, "lesson", lesson.id, lesson.source);
    lesson.sections.forEach((s) => push(`${lesson.id}#${s.id}`, "section", lesson.id, s.source));
    vocabulary.forEach((v) => push(v.id, "vocabulary", lesson.id, v.source));
    exercises.forEach((e) => push(e.id, "exercise", lesson.id, e.source, isGenerated(e)));
    if (exam) push(exam.id, "exam", lesson.id, { origin: "supplementary", pages: [] });
  }

  // Lesson entries only count for pages when the lesson has no other content (missing lessons, from the summary).
  const contentless = new Set(modules.filter((m) => m.lesson.sections.length === 0).map((m) => m.lesson.id));
  const pages: Record<string, string[]> = {};
  for (let p = 1; p <= pageCount; p++) pages[String(p)] = [];
  for (const e of entries) for (const p of e.pages) if (e.kind !== "lesson" || contentless.has(e.id)) pages[String(p)]?.push(e.id);

  return {
    pdf: "docs/Japonais-niveau-1.pdf",
    pageCount,
    lessons: modules.map(({ lesson, vocabulary, exercises, exam }) => ({
      id: lesson.id,
      order: lesson.order,
      number: lesson.number,
      title: lesson.title,
      status: lesson.status,
      pages: lesson.source.pages,
      sections: lesson.sections.length,
      vocabulary: vocabulary.length,
      exercises: {
        pdf: exercises.filter((e) => !isGenerated(e) && e.source.origin === "pdf").length,
        supplementary: exercises.filter((e) => !isGenerated(e) && e.source.origin === "supplementary").length,
        generated: exercises.filter(isGenerated).length,
      },
      examId: exam?.id ?? null,
      examPool: exam?.questionIds.length ?? 0,
    })),
    pages,
    uncoveredPages: Object.entries(pages)
      .filter(([, ids]) => ids.length === 0)
      .map(([p]) => Number(p)),
    entries,
  };
}
