# Kaizen 改善

> A French-language course app for the « Japonais niveau 1 » textbook: lessons in the book's order, corrected exercises, micro-exams, hiragana and katakana (reading and handwriting), spaced-repetition reviews and local progress tracking.

[![CI](https://github.com/TheGreatArthur/KAIZEN/actions/workflows/ci.yml/badge.svg)](https://github.com/TheGreatArthur/KAIZEN/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

The UI is in French. Romaji follow the Hepburn system.

## Features

- **Course** (`/cours`): pronunciation, greetings and lessons 1–10 of the PDF, with explanations, grammar, examples, dialogues, tables, vocabulary and illustrations. Lessons 11–20 are listed but marked as absent from the provided PDF.
- **Exercises** (`/cours/<lesson>/exercices`): MCQ, typed answers, fill-in-the-blank, reordering, matching, dialogues and handwriting. The correction (expected answer, accepted variants, explanation, rule, hints on particles / dakuten / small kana / long vowels) shows after each answer.
- **Micro-exams** (`/cours/<lesson>/examen`): 8–9 questions drawn from the lesson pool, at least one new application, corrections at the end only, score, notions to review, retry, attempt history and best score. Pass threshold 80 % by default (configurable).
- **Kana** (`/kana`): hiragana and katakana with shared components. Reading: MCQ in both directions, typing grid, words made only of the selected kana, audio when a Japanese voice is installed. Writing: guided or free, undo, erase, approximate stroke check against KanjiVG.
- **Reviews** (`/revisions`): Leitner boxes (0, 1, 3, 7, 14, 30 days); failed items come back the same day.
- **Progress** (`/progression`, `/parametres`): stored in this browser (no sync between devices), versioned with migrations, JSON export/import with validation, reset with confirmation.
- Mobile-first: bottom tab bar, 44 px targets, iOS safe areas, touch drawing without page scroll, keyboard navigation.

No AI service, no backend.

## Quick start

Prerequisites: Node.js ≥ 20 and pnpm ≥ 9 (`corepack enable`). No environment variables are needed.

```bash
make dev        # = pnpm install && pnpm dev → http://localhost:3000
```

| Command | What it does |
| --- | --- |
| `pnpm lint` / `pnpm typecheck` | ESLint / `next typegen && tsc --noEmit` |
| `pnpm test` | Unit, content-integrity and component tests (Vitest, RTL) |
| `pnpm build && pnpm test:e2e` | Playwright end-to-end tests (desktop + 375 px touch profile) against `next start` |
| `pnpm manifest` | Regenerates `src/content/source-manifest.json` |
| `pnpm format` | Prettier |

## Documentation

- [docs/SPECIFICATIONS.md](docs/SPECIFICATIONS.md): the specification of this rebuild
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): folders, data flow, correction pipeline, persistence
- [docs/IMPLEMENTATION.md](docs/IMPLEMENTATION.md): what is done, decisions, limitations
- [docs/PDF_COVERAGE.md](docs/PDF_COVERAGE.md): page-by-page coverage of the PDF, gaps
- [docs/pdf/TRANSCRIPTION.md](docs/pdf/TRANSCRIPTION.md): transcription of the PDF used to write the content
- ADRs: [0001 stack](docs/adr/0001-stack.md), [0002 repository layer (superseded)](docs/adr/0002-repository-layer.md), [0003 stroke matching](docs/adr/0003-stroke-matching.md), [0004 content modules](docs/adr/0004-content-modules.md), [0005 progress document](docs/adr/0005-progress-document.md)

## Adding a lesson

1. Create `src/content/lessons/lecon-NN.ts` following an existing lesson (`forLesson`, `pdf()` / `supp()` sources, a micro-exam with ≥ 1 `usage: "exam"` question and a pool larger than `questionCount`).
2. Register it in `SOURCES` in `src/content/index.ts`.
3. Run `pnpm manifest`, `pnpm test`, then update `docs/PDF_COVERAGE.md` with `node scripts/pdf-coverage.mjs`.

## Tech stack

Next.js 16 (App Router), React 19, TypeScript (strict), Tailwind CSS 4, Zod, Vitest 3 + Testing Library, Playwright, pnpm.

## License

Code: [MIT](LICENSE). Stroke data: [KanjiVG](https://kanjivg.tagaini.net) © Ulrich Apel, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
