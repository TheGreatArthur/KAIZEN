# 0004. Course content as typed modules validated by Zod
Date: 2026-12-11
Status: Accepted

## Context
The app must integrate the whole level 1 PDF (12 chapters, several hundred exercises), keep each exercise tied to its lesson and its source page, and detect broken references automatically.

## Decision
- One TypeScript module per lesson (`src/content/lessons/*.ts`) exporting sections, vocabulary, concepts, exercises and the micro-exam.
- Zod schemas in `src/schemas/content.ts` are the source of truth; types are inferred from them. The registry parses every module at load time.
- Every item carries a `source` (`pdf` with pages and original id, or `supplementary`).
- Integrity checks (`src/lib/validation/integrity.ts`) and a generated manifest are part of the test suite.

## Alternatives considered
- **JSON files**: no helpers for repeated patterns (numbers, dialogues), more duplication.
- **Markdown/MDX**: good for prose, poor for structured exercises with accepted answers.
- **Database/CMS**: a backend the specification asks to avoid without need.

## Consequences
- Adding a lesson = adding a module and registering it in `src/content/index.ts`.
- Content errors fail `pnpm test` and `pnpm build`.
