"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Japanese speech through the browser's speechSynthesis API, only when a Japanese voice is
 * installed on the device. No network service is used. Without a voice, `available` is false
 * and the UI shows a plain notice instead of a broken button.
 */

function japaneseVoice(): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  return voices.find((v) => v.lang === "ja-JP") ?? voices.find((v) => v.lang.toLowerCase().startsWith("ja")) ?? null;
}

function subscribe(listener: () => void) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return () => {};
  const synth = window.speechSynthesis;
  synth.addEventListener?.("voiceschanged", listener);
  // Some browsers (Safari) populate voices late without firing the event.
  const timer = setTimeout(listener, 800);
  return () => {
    synth.removeEventListener?.("voiceschanged", listener);
    clearTimeout(timer);
  };
}

const hasVoice = () => japaneseVoice() !== null;

export function speakJapanese(text: string, rate = 0.85): boolean {
  const voice = japaneseVoice();
  if (!voice) return false;
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.voice = voice;
  u.lang = voice.lang;
  u.rate = rate;
  synth.speak(u);
  return true;
}

export function useJapaneseSpeech(enabled = true): { available: boolean; speak: (text: string) => void } {
  const available = useSyncExternalStore(subscribe, hasVoice, () => false) && enabled;
  const speak = useCallback((text: string) => {
    speakJapanese(text);
  }, []);
  return { available, speak };
}
