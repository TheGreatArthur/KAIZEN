import type { KeyValueStore } from "@/lib/storage/keyValue";
import { PROGRESS_VERSION, type Progress, progressSchema } from "@/schemas/progress";
import { createProgress } from "./progress";

export const PROGRESS_KEY = "kaizen:progress";
const V1_PREFIX = "kaizen:v1";

type V1Stats = Record<
  string,
  {
    attempts: number;
    correct: number;
    streak: number;
    lastAttemptAt: string | null;
    byExercise?: { reading?: { attempts: number; correct: number; streak: number }; calligraphy?: { attempts: number; correct: number; streak: number } };
  }
>;

type V1Session = {
  script: "hiragana" | "katakana";
  exercise: "reading" | "calligraphy";
  startedAt: string;
  finishedAt: string | null;
  correct: number;
  total: number;
};

function readJson(store: KeyValueStore, key: string): unknown {
  try {
    const raw = store.getItem(key);
    return raw ? JSON.parse(raw) : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Builds a v2 document from the v1 keys written by the first version of the app
 * (`kaizen:v1:<userId>:stats|sessions`, `kaizen:v1:selection:*`).
 * The v1 keys are left untouched so nothing is ever lost.
 */
export function migrateFromV1(store: KeyValueStore, now: Date): Progress | null {
  const userId = store.getItem(`${V1_PREFIX}:userId`);
  if (!userId) return null;
  const p = createProgress(now);
  p.legacyUserId = userId;

  const stats = (readJson(store, `${V1_PREFIX}:${userId}:stats`) ?? {}) as V1Stats;
  for (const [id, s] of Object.entries(stats)) {
    const reading = s.byExercise?.reading;
    const writing = s.byExercise?.calligraphy;
    p.kana[id] = {
      lastAt: s.lastAttemptAt ?? null,
      ...(reading ? { reading: { attempts: reading.attempts, correct: reading.correct, streak: reading.streak } } : {}),
      ...(writing ? { writing: { attempts: writing.attempts, correct: writing.correct, streak: writing.streak, bestScore: 0 } } : {}),
    };
  }

  const sessions = (readJson(store, `${V1_PREFIX}:${userId}:sessions`) ?? []) as V1Session[];
  p.kanaSessions = sessions
    .filter((s) => s.script === "hiragana" || s.script === "katakana")
    .map((s) => ({
      script: s.script,
      exercise: s.exercise === "calligraphy" ? ("writing" as const) : ("reading" as const),
      startedAt: s.startedAt,
      finishedAt: s.finishedAt,
      correct: s.correct,
      total: s.total,
    }))
    .slice(-100);

  for (const script of ["hiragana", "katakana"] as const) {
    for (const [v1, v2] of [
      ["reading", "reading"],
      ["calligraphy", "writing"],
    ] as const) {
      const rows = readJson(store, `${V1_PREFIX}:selection:${script}:${v1}`);
      if (Array.isArray(rows)) p.preferences.kanaSelection[`${script}:${v2}`] = rows.filter((r) => typeof r === "string");
    }
  }

  const result = progressSchema.safeParse(p);
  return result.success ? result.data : null;
}

/** Migrations from older versions of the v2+ document. Add one entry per version bump. */
const MIGRATIONS: Record<number, (doc: Record<string, unknown>) => Record<string, unknown>> = {};

export type ParseResult = { ok: true; progress: Progress } | { ok: false; error: string };

/** Validates (and migrates if needed) a progress document coming from storage or an import. */
export function parseProgressDocument(input: unknown): ParseResult {
  if (!input || typeof input !== "object") return { ok: false, error: "Le fichier ne contient pas un objet JSON." };
  let doc = input as Record<string, unknown>;
  const version = typeof doc.version === "number" ? doc.version : NaN;
  if (!Number.isInteger(version)) return { ok: false, error: "Champ « version » manquant." };
  if (version > PROGRESS_VERSION) {
    return { ok: false, error: `Version ${version} plus récente que celle de l'application (${PROGRESS_VERSION}).` };
  }
  for (let v = version; v < PROGRESS_VERSION; v++) {
    const migrate = MIGRATIONS[v];
    if (!migrate) return { ok: false, error: `Aucune migration depuis la version ${v}.` };
    doc = migrate(doc);
  }
  const result = progressSchema.safeParse(doc);
  if (!result.success) {
    const issue = result.error.issues[0];
    return { ok: false, error: `Données invalides (${issue.path.join(".") || "racine"} : ${issue.message}).` };
  }
  return { ok: true, progress: result.data };
}

/** Loads the progress document, migrating the v1 keys on first launch. */
export function loadProgress(store: KeyValueStore, now: Date): { progress: Progress; warning?: string } {
  const raw = store.getItem(PROGRESS_KEY);
  if (raw) {
    try {
      const parsed = parseProgressDocument(JSON.parse(raw));
      if (parsed.ok) return { progress: parsed.progress };
      // Keep the unreadable document aside instead of deleting it.
      store.setItem(`${PROGRESS_KEY}:corrupted:${now.getTime()}`, raw);
      return { progress: createProgress(now), warning: parsed.error };
    } catch {
      store.setItem(`${PROGRESS_KEY}:corrupted:${now.getTime()}`, raw);
      return { progress: createProgress(now), warning: "Données de progression illisibles : elles ont été mises de côté." };
    }
  }
  const migrated = migrateFromV1(store, now);
  return { progress: migrated ?? createProgress(now) };
}
