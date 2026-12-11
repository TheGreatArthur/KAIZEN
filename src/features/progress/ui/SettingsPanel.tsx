"use client";

import { useRef, useState } from "react";
import { parseProgressDocument } from "@/features/progress/migrations";
import { setPreferences } from "@/features/progress/progress";
import type { Preferences } from "@/schemas/progress";
import { replaceProgress, resetProgress, updateProgress, useProgress, useStorageStatus } from "@/stores/progressStore";

export function SettingsPanel() {
  const p = useProgress();
  const status = useStorageStatus();
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  if (!p) return <p className="text-muted">Chargement…</p>;
  const set = (patch: Partial<Preferences>) => updateProgress((q, now) => setPreferences(q, patch, now));

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(p, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `kaizen-progression-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importJson = async (f: File) => {
    try {
      const parsed = parseProgressDocument(JSON.parse(await f.text()));
      if (!parsed.ok) return setMessage({ ok: false, text: `Import refusé : ${parsed.error}` });
      replaceProgress(parsed.progress);
      setMessage({ ok: true, text: "Progression importée." });
    } catch {
      setMessage({ ok: false, text: "Import refusé : le fichier n'est pas un JSON valide." });
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {status && !status.persistent && (
        <p className="rounded-lg bg-warning-soft p-3 text-sm">
          Le stockage local est indisponible (navigation privée ?) : la progression sera perdue à la fermeture.
        </p>
      )}
      {status?.warning && <p className="rounded-lg bg-warning-soft p-3 text-sm">{status.warning}</p>}
      {status?.saveError && <p className="rounded-lg bg-error-soft p-3 text-sm">{status.saveError}</p>}

      <section className="card flex flex-col gap-4 p-4" aria-labelledby="prefs">
        <h2 id="prefs" className="text-lg font-semibold">
          Préférences
        </h2>
        <label className="flex flex-col gap-1">
          <span className="font-medium">Seuil de réussite des micro-examens : {p.preferences.examThreshold} %</span>
          <input
            type="range"
            min={50}
            max={100}
            step={5}
            value={p.preferences.examThreshold}
            onChange={(e) => set({ examThreshold: Number(e.target.value) })}
            className="min-h-11"
          />
        </label>
        <label className="flex min-h-11 items-center gap-2">
          <input type="checkbox" checked={p.preferences.showRomaji} onChange={(e) => set({ showRomaji: e.target.checked })} />
          Afficher les romaji dans les leçons et les exercices
        </label>
        <label className="flex min-h-11 items-center gap-2">
          <input type="checkbox" checked={p.preferences.audio} onChange={(e) => set({ audio: e.target.checked })} />
          Audio (synthèse vocale du navigateur, si une voix japonaise est installée)
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-medium">Tolérance du tracé</span>
          <select
            className="field sm:w-60"
            value={p.preferences.handwritingTolerance}
            onChange={(e) => set({ handwritingTolerance: e.target.value as Preferences["handwritingTolerance"] })}
          >
            <option value="easy">Facile</option>
            <option value="normal">Normale</option>
            <option value="strict">Stricte</option>
          </select>
        </label>
      </section>

      <section className="card flex flex-col gap-3 p-4" aria-labelledby="data">
        <h2 id="data" className="text-lg font-semibold">
          Données
        </h2>
        <p className="text-sm text-muted">
          La progression est stockée dans ce navigateur (localStorage, schéma version {p.version}). Elle n&apos;est pas synchronisée entre appareils :
          exportez-la puis importez-la pour la transférer.
        </p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn" onClick={exportJson}>
            Exporter (JSON)
          </button>
          <button type="button" className="btn" onClick={() => file.current?.click()}>
            Importer…
          </button>
          <input
            ref={file}
            type="file"
            accept="application/json,.json"
            className="sr-only"
            tabIndex={-1}
            aria-hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void importJson(f);
              e.target.value = "";
            }}
          />
        </div>
        <div aria-live="polite">
          {message && <p className={`rounded-lg p-3 text-sm ${message.ok ? "bg-success-soft" : "bg-error-soft"}`}>{message.text}</p>}
        </div>
        {!confirmReset ? (
          <button type="button" className="btn self-start" onClick={() => setConfirmReset(true)}>
            Réinitialiser la progression…
          </button>
        ) : (
          <div role="alertdialog" aria-labelledby="reset-q" className="flex flex-col gap-2 rounded-lg border border-error p-3">
            <p id="reset-q" className="font-medium">
              Effacer toute la progression (leçons, exercices, examens, kana, préférences) ? Cette action est irréversible : exportez d&apos;abord si besoin.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  resetProgress();
                  setConfirmReset(false);
                  setMessage({ ok: true, text: "Progression réinitialisée." });
                }}
              >
                Oui, tout effacer
              </button>
              <button type="button" className="btn" onClick={() => setConfirmReset(false)} autoFocus>
                Annuler
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
