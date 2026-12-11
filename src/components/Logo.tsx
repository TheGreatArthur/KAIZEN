import type { CSSProperties } from "react";

/** Hinomaru disc inside an open brush circle (ensō), drawn once on load. */
export function LogoMark({ size = 32 }: { size?: number }) {
  const ring = { "--len": 0.86, "--dur": "1200ms", transform: "rotate(-60deg)", transformOrigin: "center" } as CSSProperties;
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden focusable="false">
      <circle cx="20" cy="20" r="16.5" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" pathLength={1} className="draw" style={ring} />
      <circle cx="20" cy="20" r="8.5" fill="var(--accent-fill)" className="animate-pop" style={{ animationDelay: "550ms" }} />
    </svg>
  );
}
