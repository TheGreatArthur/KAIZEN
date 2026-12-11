"use client";

import { MoonIcon, SunIcon } from "@/components/icons";
import { setTheme, type ThemeChoice, useResolvedTheme, useThemeChoice } from "@/lib/theme/theme";

/** One-tap switch between light and dark. */
export function ThemeToggle() {
  const theme = useResolvedTheme();
  const dark = theme === "dark";
  return (
    <button
      type="button"
      onClick={() => setTheme(dark ? "light" : "dark")}
      aria-label={dark ? "Mode clair" : "Mode sombre"}
      className="relative grid h-10 w-10 place-items-center rounded-full text-muted transition-colors hover:bg-card-muted hover:text-ink"
    >
      <span className={`absolute transition-all duration-500 ${dark ? "rotate-90 scale-50 opacity-0" : "rotate-0 scale-100 opacity-100"}`}>
        <SunIcon size={20} />
      </span>
      <span className={`absolute transition-all duration-500 ${dark ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-50 opacity-0"}`}>
        <MoonIcon size={19} />
      </span>
    </button>
  );
}

const CHOICES: [ThemeChoice, string][] = [
  ["system", "Système"],
  ["light", "Clair"],
  ["dark", "Sombre"],
];

/** Segmented control for the settings page. */
export function ThemePicker() {
  const choice = useThemeChoice();
  return (
    <div role="radiogroup" aria-label="Apparence" className="inline-flex rounded-full bg-card-muted p-1">
      {CHOICES.map(([value, label]) => (
        <button
          key={value}
          type="button"
          role="radio"
          aria-checked={choice === value}
          onClick={() => setTheme(value)}
          className={`min-h-10 rounded-full px-4 text-sm font-medium transition-all duration-300 ${choice === value ? "bg-card text-ink shadow-sm" : "text-muted hover:text-ink"}`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
