# Changelog

All notable changes to this project are documented here. Format: [Keep a Changelog](https://keepachangelog.com/), versioning: [SemVer](https://semver.org/).

## [Unreleased]

### Added
- Romaji under every Japanese word of the lessons and exercises, controlled by the Romaji switch (also on exercise and exam pages).
- Redesign: glass surfaces, hinomaru red accent, coherent light/dark/system theme, SVG icons and animations, bottom tab bar with icons.
- Drawn scenes replace the PDF crops: Fluent Emoji drawings (MIT), SVG clocks, calendars, coins and notes; drawings next to vocabulary.
- Wider answer tolerance: short or full-sentence Japanese answers, repeated topic, and French times written 8h, 8 h 00, 20h or 08:00.
- Course rebuilt around the « Japonais niveau 1 » PDF: pronunciation, greetings and lessons 1–10, with sections, vocabulary, illustrations and source pages; lessons 11–20 listed as absent from the PDF.
- Exercise engine (MCQ, text, fill-in, reordering, matching, dialogue, handwriting) with corrections after each answer.
- Micro-exams per lesson: end-of-exam correction, configurable threshold, attempt history, best score, self-validation of unrecognized answers, notions to review.
- Katakana (data, KanjiVG files, reading and writing), MCQ reading in both directions, word reading, audio through the browser's Japanese voice.
- Spaced-repetition reviews, progression page, settings with export/import/reset.
- Content integrity checks, `src/content/source-manifest.json`, `docs/PDF_COVERAGE.md`, component and Playwright tests.

### Changed
- Shorter interface copy; no PDF page labels on screen.
- Progress is a single versioned document (`kaizen:progress`) migrated from the v1 keys, which are kept.
- Mobile bottom navigation; plain visual style.
- Old routes `/hiragana/*` redirect to `/kana/hiragana/*`.

### Removed
- Repository layer, kanji placeholder pages and "coming soon" cards.

## [0.1.0]

### Added
- Home page with script cards (hiragana progress bar, katakana/kanji "coming soon") and a "Resume" block.
- Hiragana hub with Course (coming soon), Reading and Calligraphy cards and per-exercise stats.
- Reading exercise reproducing the Tofugu kana quiz: column selector, auto-validating card grid, results screen.
- Calligraphy exercise: KanjiVG stroke-order animation, brush canvas (Pointer Events), model & guided modes, rule-based stroke matcher with easy/normal/strict tolerance.
- Complete hiragana data (46 main kana, 25 dakuten/handakuten, 33 combinations) and KanjiVG SVGs.
- Repository layer (static characters, localStorage progress & preferences) behind a single container.
- Unit tests (Vitest), CI workflow, ADRs and future database schema (`docs/DATABASE.md`).
