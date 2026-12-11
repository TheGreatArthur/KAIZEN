import type { ReviewItem } from "@/schemas/progress";

/**
 * Leitner spaced repetition, deliberately simple and transparent:
 * a right answer moves the item up one box, a wrong answer sends it back to box 0.
 * The next review happens after the interval of the new box.
 */
export const REVIEW_INTERVALS_DAYS = [0, 1, 3, 7, 14, 30] as const;
export const MAX_BOX = REVIEW_INTERVALS_DAYS.length - 1;

const DAY_MS = 86_400_000;

/** Review keys: `exercise:<id>`, `kana:<id>`, `vocab:<id>`. */
export type ReviewKind = "exercise" | "kana" | "vocab";

export function reviewKey(kind: ReviewKind, id: string): string {
  return `${kind}:${id}`;
}

export function parseReviewKey(key: string): { kind: ReviewKind; id: string } | null {
  const i = key.indexOf(":");
  const kind = key.slice(0, i);
  if (kind !== "exercise" && kind !== "kana" && kind !== "vocab") return null;
  return { kind, id: key.slice(i + 1) };
}

/** Due dates are aligned on the start of the day so a whole day's reviews appear together. */
function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function scheduleReview(item: ReviewItem | undefined, correct: boolean, now: Date): ReviewItem {
  const box = correct ? Math.min((item?.box ?? 0) + 1, MAX_BOX) : 0;
  const due = new Date(startOfDay(now).getTime() + REVIEW_INTERVALS_DAYS[box] * DAY_MS);
  return {
    box,
    due: due.toISOString(),
    lastAt: now.toISOString(),
    lapses: (item?.lapses ?? 0) + (correct ? 0 : 1),
  };
}

export function isDue(item: ReviewItem, now: Date): boolean {
  return new Date(item.due).getTime() <= now.getTime();
}

/** Due items, most urgent first (lowest box, then oldest due date). */
export function dueItems(review: Record<string, ReviewItem>, now: Date): [string, ReviewItem][] {
  return Object.entries(review)
    .filter(([, item]) => isDue(item, now))
    .sort(([, a], [, b]) => a.box - b.box || a.due.localeCompare(b.due));
}

export function describeBox(box: number): string {
  const days = REVIEW_INTERVALS_DAYS[box];
  if (days === 0) return "à revoir aujourd'hui";
  return days === 1 ? "revu dans 1 jour" : `revu dans ${days} jours`;
}
