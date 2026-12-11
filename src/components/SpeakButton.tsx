"use client";

import { useJapaneseSpeech } from "@/lib/audio/speech";
import { useProgress } from "@/stores/progressStore";

/** Reads Japanese text aloud when the device has a Japanese voice; renders nothing otherwise. */
export function SpeakButton({ text, label = "Écouter", className = "" }: { text: string; label?: string; className?: string }) {
  const progress = useProgress();
  const { available, speak } = useJapaneseSpeech(progress?.preferences.audio ?? true);
  if (!available) return null;
  return (
    <button type="button" className={`btn text-sm ${className}`} onClick={() => speak(text)} aria-label={`${label} : ${text}`}>
      <span aria-hidden>🔊</span> {label}
    </button>
  );
}

/** Short notice shown once per page when audio cannot be offered. */
export function AudioNotice() {
  const progress = useProgress();
  const enabled = progress?.preferences.audio ?? true;
  const { available } = useJapaneseSpeech(enabled);
  if (available || !progress) return null;
  return (
    <p className="text-xs text-muted">
      {enabled
        ? "Audio indisponible : aucune voix japonaise n'est installée sur cet appareil (réglages du système → synthèse vocale)."
        : "Audio désactivé dans les paramètres."}
    </p>
  );
}
