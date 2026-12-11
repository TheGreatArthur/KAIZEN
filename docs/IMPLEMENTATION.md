# Implementation notes

Status of the rebuild described in `docs/SPECIFICATIONS.md`. Updated with each change.

## Done

| Area | What exists | Where |
| --- | --- | --- |
| Course | Prononciation, Salutations and lessons 1–10 in PDF order; lessons 11–20 listed as absent from the PDF | `src/content/lessons/` |
| Lesson page | Title, objectives, explanations, grammar, examples, dialogues, tables, vocabulary, cropped illustrations, PDF page of each section, romaji toggle, « S'entraîner », « Passer le micro-examen », « Leçon suivante », free navigation | `src/app/cours/[lessonId]/page.tsx` |
| Exercises | 336 exercises adapted from the PDF, 56 supplementary ones (new contexts, exam-only applications), 315 generated vocabulary MCQs. Types: MCQ, text, fill-in, reordering, matching, dialogue, handwriting | `src/content`, `src/features/exercises` |
| Corrections | After each practice answer: verdict, expected answer, accepted variants, explanation, rule, hints | `Correction.tsx` |
| Micro-exams | One per available lesson, 8–9 questions drawn from a pool of 11–22, at least one exam-only application, no correction before the end, results with score, errors, explanations, notions to review (links to the lesson section), « Recommencer », all attempts and best score kept, threshold 80 % configurable, previous questions drawn last | `src/features/exams` |
| Kana | Hiragana and katakana with the same components. Reading: MCQ both directions, typing grid, words made only of the selected kana (course vocabulary + required list), audio. Writing: guided (model + next-stroke arrow) or free, undo, erase, validate, approximate score with a visible disclaimer, small kana and ー for writing | `src/features/kana` |
| Audio | `speechSynthesis` only when a `ja` voice is installed; otherwise a notice, no broken button | `src/lib/audio/speech.ts` |
| Progress | Lessons viewed/completed, exercise answers, exam attempts, kana studied/mastered, recurring errors, last activity, preferences; v1 migration; export/import (Zod); reset with confirmation | `src/features/progress`, `src/stores` |
| Reviews | Leitner boxes 0–5 (0, 1, 3, 7, 14, 30 days), deterministic; failures go back to box 0 | `src/features/review` |
| Mobile | Bottom tab bar with safe area, 44 px targets, 16 px inputs (no iOS zoom), canvas with DPR, `touch-action: none`, non-passive touch listeners, `pointercancel` | `Navbar.tsx`, `DrawingCanvas.tsx` |
| Coverage | `docs/PDF_COVERAGE.md`, `src/content/source-manifest.json`, integrity checks | `src/lib/validation` |

## Decisions

- **Content in TypeScript modules validated by Zod** rather than JSON or a CMS: helpers (number readings, repeated patterns) keep the 700+ items consistent, and the schema catches mistakes at build time. See ADR 0004.
- **One progress document** instead of the v1 repository layer: simpler to migrate, export and validate. See ADR 0005.
- **Exam answers are recorded in the progress** like practice answers, so failed exam questions feed the reviews.
- **Unrecognized answers** never change the review schedule.
- **Digits are accepted** in Japanese answers (the PDF itself writes ９じ), except where reading numbers is the point of the exercise.
- **Small marks っ, ッ, ー** are always allowed in the words of the reading exercise; small vowels (ゃ, ァ…) need their combination to be selected.
- The v1 hiragana routes redirect to `/kana/hiragana/*`.

## Limitations

- Lesson 5 page 2 and lessons 11–20 are not in the PDF: nothing was invented for them (see `docs/PDF_COVERAGE.md`).
- The stroke matcher is rule-based and approximate; its thresholds are empirical.
- Audio depends on the voices installed on the device (often none on Linux/Android Chrome without a Japanese pack).
- E2E tests run in Chromium (desktop and a 375 px touch profile). Safari iOS was not tested on a real device; WebKit is not installed in this environment.
- Progress is per browser; there is no account or synchronization.
- `next build` sometimes stops on a Next.js security advisory check for 16.4.3; a second run succeeds. Upgrading Next.js is left to a separate change.
