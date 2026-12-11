"use client";

import { useSyncExternalStore } from "react";
import { loadProgress, PROGRESS_KEY } from "@/features/progress/migrations";
import { createProgress } from "@/features/progress/progress";
import { browserStore, type KeyValueStore } from "@/lib/storage/keyValue";
import type { Progress } from "@/schemas/progress";

/**
 * Single client-side store for the progress document. Data lives in this browser only
 * (localStorage): there is no account and no synchronization between devices.
 */

interface StoreState {
  progress: Progress;
  persistent: boolean;
  warning?: string;
  saveError?: string;
}

let state: StoreState | null = null;
let backend: KeyValueStore | null = null;
const listeners = new Set<() => void>();

function ensure(): StoreState {
  if (state) return state;
  const { store, persistent } = browserStore();
  backend = store;
  const loaded = loadProgress(store, new Date());
  state = { progress: loaded.progress, persistent, warning: loaded.warning };
  if (persistent) persist(loaded.progress);
  window.addEventListener("storage", (e) => {
    if (e.key !== PROGRESS_KEY || !backend) return;
    const reloaded = loadProgress(backend, new Date());
    state = { ...state!, progress: reloaded.progress };
    emit();
  });
  return state;
}

function persist(progress: Progress) {
  try {
    backend?.setItem(PROGRESS_KEY, JSON.stringify(progress));
    if (state?.saveError) state = { ...state, saveError: undefined };
  } catch {
    state = { ...state!, saveError: "Impossible d'enregistrer la progression (stockage plein ou désactivé)." };
  }
}

function emit() {
  for (const l of listeners) l();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Applies a pure update to the progress document and persists it. */
export function updateProgress(fn: (p: Progress, now: Date) => Progress): void {
  const current = ensure();
  const next = fn(current.progress, new Date());
  if (next === current.progress) return;
  state = { ...current, progress: next };
  persist(next);
  emit();
}

export function replaceProgress(progress: Progress): void {
  ensure();
  state = { ...state!, progress };
  persist(progress);
  emit();
}

export function resetProgress(): void {
  replaceProgress(createProgress(new Date()));
}

export function getProgressSnapshot(): Progress {
  return ensure().progress;
}

/** Progress document, or `null` during server rendering and before hydration. */
export function useProgress(): Progress | null {
  return useSyncExternalStore(
    subscribe,
    () => ensure().progress,
    () => null,
  );
}

export function useStorageStatus(): { persistent: boolean; warning?: string; saveError?: string } | null {
  return useSyncExternalStore(
    subscribe,
    () => ensure(),
    () => null,
  );
}

/** Test helper: forget the in-memory state. */
export function __resetStoreForTests(store?: KeyValueStore) {
  state = null;
  backend = store ?? null;
}
