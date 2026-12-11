# 0005. A single versioned progress document
Date: 2026-12-11
Status: Accepted (supersedes 0002)

## Context
Progress now covers lessons, exercises, exams, kana, reviews and preferences. It must be versioned, migrated, exported and imported with validation. The v1 repository layer (several async repositories and keys) made export, validation and migration harder than needed for local storage.

## Decision
- One JSON document under `kaizen:progress` with a `version`, validated by `progressSchema`.
- Pure update functions (`features/progress/progress.ts`) applied through a small store (`stores/progressStore.ts`) based on `useSyncExternalStore`.
- `MIGRATIONS[v]` upgrades older documents; the v1 keys are migrated once and left in place.
- An unreadable document is moved aside, never deleted.

## Consequences
- Export/import is a validated copy of the document.
- A future server sync would send the same document (or derive tables from it, see `docs/DATABASE.md`).
