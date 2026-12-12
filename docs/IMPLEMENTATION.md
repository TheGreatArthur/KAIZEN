# Implementation notes

Status of the rebuild described in `docs/SPECIFICATIONS.md`. Updated with each change.

## Done

| Area | What exists | Where |
| --- | --- | --- |
| Course | Prononciation, Salutations and lessons 1–10 in PDF order; lessons 11–20 listed as absent from the PDF | `src/content/lessons/` |
| Lesson page | Title, objectives, explanations, grammar, examples, dialogues, tables, vocabulary with drawings, drawn scenes (tiles, calendars, money, conversations), dialogues as chat bubbles, romaji switch, « S'entraîner », « Micro-examen », previous/next, free navigation | `src/app/cours/[lessonId]/page.tsx` |
| Exercises | 336 exercises adapted from the PDF, 56 supplementary ones (new contexts, exam-only applications), 315 generated vocabulary MCQs. Types: MCQ, text, fill-in, reordering, matching, dialogue, handwriting | `src/content`, `src/features/exercises` |
| Corrections | After each practice answer: animated verdict, expected answer, accepted variants, explanation, rule, hints | `Correction.tsx` |
| Romaji under Japanese | Every kana word of the lessons and exercises gets its romaji underneath (ruby), computed by `segmentJapanese` (particles は/へ read wa/e, long vowels with a circumflex). Hidden by the Romaji switch; not shown where the reading is the answer (romaji answers, spelling of a word given in [romaji], kana ↔ reading matching, tracing); not added where the content already spells the reading | `src/lib/japanese/romaji.ts`, `src/components/JaText.tsx`, `src/features/exercises/romaji.ts` |
| Answer tolerance | Japanese answers also accept the short answer, the full sentence repeating the topic (あなた → わたし), the time core of a ます answer to a time question, with or without です; French time answers accept 8h, 8 h 00, 20h, 08:00, « il est 8 heures » | `src/lib/corrections/tolerance.ts` |
| Design | Glass surfaces, hinomaru red accent, light/dark/system theme applied before first paint, SVG icons and animations (ensō logo, sun and waves, progress rings, verdict marks), reduced-motion support | `src/app/globals.css`, `src/lib/theme`, `src/components` |
| Illustrations | The PDF crops are replaced by scenes built from Fluent Emoji drawings (197 SVG files under `public/drawings`, MIT) plus SVG clocks, calendars and money. Crops stay in `public/illustrations` as fallback (`src` field) | `src/features/illustrations`, `src/content/drawings.json` |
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
- **Drawings are vendored**, not fetched at runtime: `scripts/fetch-drawings.mjs` downloads the Fluent Emoji Flat SVGs listed in `src/content/drawings.json` once. They were chosen to match the situations of the scans; the scans themselves are greyscale photographs and read poorly on a phone.
- **No page labels in the interface**: the PDF page of each item stays in the content (`source`, `pages`) and in the coverage manifest, not on screen.
- **Answer tolerance is generated**, not hand-written in each exercise: `widenJapaneseAnswers` derives variants from the accepted patterns and the prompt; demonstratives (これ/それ) and question words are never added, so ko-so-a-do exercises stay strict.
- **Theme** is stored in `localStorage` (`kaizen:theme`), outside the progress document, so an inline script can apply it before the first paint.

## Limitations

- Lesson 5 page 2 and lessons 11–20 are not in the PDF: nothing was invented for them (see `docs/PDF_COVERAGE.md`).
- The stroke matcher is rule-based and approximate; its thresholds are empirical.
- Audio depends on the voices installed on the device (often none on Linux/Android Chrome without a Japanese pack).
- E2E tests run in Chromium (desktop and a 375 px touch profile). Safari iOS was not tested on a real device; WebKit is not installed in this environment.
- Automatic romaji reads a final は/へ as a particle and cannot read kanji; a word ending in は that is not a particle (はは) would be shown as « wa ».
- Some drawings are approximations of the scanned scene (e.g. a child for « un petit homme », a person lifting for « une boîte lourde »).
- A few catalogue entries in `drawings.json` are unused; they cost a few kilobytes and are left for future scenes.
- Progress is per browser; there is no account or synchronization.
- `next build` sometimes stops on a Next.js security advisory check for 16.4.3; a second run succeeds. Upgrading Next.js is left to a separate change.
