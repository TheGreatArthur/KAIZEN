# Architecture

```text
src/
├── app/                  Routes (App Router). Pages are thin: they read content and render feature components.
│   ├── cours/[lessonId]/{page,exercices/page,examen/page}.tsx
│   ├── kana/{hiragana,katakana}/{page,ecriture/page,lecture/page}.tsx
│   └── revisions, progression, parametres
├── content/              Pedagogical content, no UI code
│   ├── lessons/*.ts      One module per lesson: sections, vocabulary, concepts, exercises, micro-exam
│   ├── exercises/        Generated vocabulary MCQs (deterministic)
│   ├── kana/             Hiragana and katakana data, reading words
│   ├── index.ts          Registry: parses every module with Zod, exposes lookups
│   └── source-manifest.json  Generated: PDF page → content ids
├── schemas/              Zod schemas (source of truth); TS types are inferred in src/types
├── lib/                  Framework-free logic
│   ├── japanese/         kana ↔ romaji, normalization, number/time/date readings
│   ├── corrections/      answer patterns and checkText (status + hints)
│   ├── validation/       content integrity checks and manifest builder
│   ├── audio/            speechSynthesis wrapper (Japanese voice only)
│   └── storage/          KeyValueStore (localStorage or in-memory)
├── features/             Business logic + UI per domain
│   ├── lessons/          Lesson sections, romaji toggle, lesson status
│   ├── exercises/        evaluate(), inputs per exercise type, correction panel, practice session
│   ├── exams/            draw, scoring, self-validation, exam session
│   ├── kana/             handwriting (canvas, KanjiVG glyphs, stroke matcher), reading (MCQ, grid, words)
│   ├── progress/         pure updates of the progress document, migrations, progress/settings UI
│   └── review/           Leitner scheduling and review session
├── stores/progressStore.ts  The only place that reads/writes localStorage (useSyncExternalStore)
└── components/           Shared UI (navigation, page header, progress bar, speak button)
```

## Data flow

1. Content modules are plain TypeScript objects typed with `z.input` of the schemas. `src/content/index.ts` parses them at load time (an invalid module fails the build and the tests), adds the generated vocabulary MCQs and builds lookup maps.
2. Pages are statically generated (`generateStaticParams`) from the registry. Interactive parts are client components.
3. A learner action calls a pure function of `features/progress/progress.ts` through `updateProgress(fn)`. The store persists the new document and notifies subscribers.
4. Nothing is read from storage on the server: `useProgress()` returns `null` during SSR and hydration, and components render a neutral state until then.

## Correction pipeline

`evaluate(exercise, answer)` (features/exercises) dispatches per type. Typed Japanese answers go through `checkText`:

1. NFKC, kanji of the vocabulary → kana (IME input), digits → readings (9じ → くじ) unless `acceptDigits: false`.
2. Romaji → kana (Hepburn and common variants, ô/ê/û, n'), katakana → hiragana, ー → vowel, punctuation and spaces dropped.
3. Comparison with every expansion of the accepted patterns. Only with romaji input are は/へ/を relaxed (a learner typing « wa » cannot type は).
4. When nothing matches, hints compare the answer with the closest accepted variant: particle, dakuten, small kana, long vowel. These are explanations, never a reason to accept.
5. French answers ignore case, accents and punctuation. `open: true` exercises report « non reconnue » instead of « incorrect »; in exams the learner can then accept the answer after reading the correction.

## Persistence

A single versioned document (`kaizen:progress`, `version: 2`, see `src/schemas/progress.ts`). `loadProgress` validates it, applies `MIGRATIONS[v]` step by step, migrates the v1 keys of the first version of the app (kept, never deleted) and sets an unreadable document aside under `kaizen:progress:corrupted:<time>`. Export/import uses the same validation. Storage is local to the browser: there is no synchronization between devices.
