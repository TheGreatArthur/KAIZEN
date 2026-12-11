"use client";

import { useJapaneseSpeech } from "@/lib/audio/speech";
import { useProgress } from "@/stores/progressStore";
import { SpeakerIcon } from "./icons";

/**
 * Reads Japanese text aloud when the device has a Japanese voice; renders nothing otherwise.
 * `compact` renders a round icon button for inline use.
 */
export function SpeakButton({
  text,
  label = "Écouter",
  className = "",
  compact = false,
}: {
  text: string;
  label?: string;
  className?: string;
  compact?: boolean;
}) {
  const progress = useProgress();
  const { available, speak } = useJapaneseSpeech(progress?.preferences.audio ?? true);
  if (!available) return null;
  if (compact)
    return (
      <button
        type="button"
        onClick={() => speak(text)}
        aria-label={`${label} : ${text}`}
        className={`inline-flex size-8 items-center justify-center rounded-full text-accent transition hover:bg-accent-soft active:scale-90 ${className}`}
      >
        <SpeakerIcon size={18} />
      </button>
    );
  return (
    <button type="button" className={`btn text-sm ${className}`} onClick={() => speak(text)} aria-label={`${label} : ${text}`}>
      <SpeakerIcon size={18} /> {label}
    </button>
  );
}

/** Short notice shown once per page when audio cannot be offered. */
export function AudioNotice() {
  const progress = useProgress();
  const enabled = progress?.preferences.audio ?? true;
  const { available } = useJapaneseSpeech(enabled);
  if (available || !progress) return null;
  return <p className="text-xs text-faint">{enabled ? "Pas de voix japonaise sur cet appareil." : "Audio désactivé."}</p>;
}
