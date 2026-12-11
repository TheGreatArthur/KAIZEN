import type { CSSProperties } from "react";

/** Home illustration: a rising red sun inside an ensō, above slowly moving seigaiha waves. */
export function HeroArt({ className = "" }: { className?: string }) {
  const wave = (y: number, delay: number, opacity: number) => (
    <g key={y} style={{ animation: `wave-slide 9s ease-in-out ${delay}s infinite alternate` }} opacity={opacity}>
      {Array.from({ length: 9 }, (_, i) => {
        const cx = -20 + i * 40 + (y % 40 === 0 ? 0 : 20);
        return (
          <g key={i} fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d={`M${cx - 20} ${y} a20 20 0 0 1 40 0`} />
            <path d={`M${cx - 13} ${y} a13 13 0 0 1 26 0`} />
            <path d={`M${cx - 6} ${y} a6 6 0 0 1 12 0`} />
          </g>
        );
      })}
    </g>
  );
  return (
    <svg viewBox="0 0 320 260" className={className} role="img" aria-label="Soleil rouge dans un cercle tracé au pinceau, au-dessus de vagues">
      <defs>
        <radialGradient id="sun" cx="42%" cy="38%" r="75%">
          <stop offset="0%" stopColor="#e4224d" />
          <stop offset="70%" stopColor="var(--accent-fill)" />
          <stop offset="100%" stopColor="#a8002a" />
        </radialGradient>
        <clipPath id="sea">
          <rect x="0" y="178" width="320" height="82" />
        </clipPath>
      </defs>
      <circle cx="160" cy="112" r="96" fill="var(--accent-soft)" className="animate-pop" />
      <circle
        cx="160"
        cy="112"
        r="88"
        fill="none"
        stroke="currentColor"
        strokeWidth="7"
        strokeLinecap="round"
        pathLength={1}
        className="draw"
        style={{ "--len": 0.9, "--dur": "1600ms", transform: "rotate(-75deg)", transformOrigin: "160px 112px" } as CSSProperties}
      />
      <circle cx="160" cy="112" r="50" fill="url(#sun)" style={{ animation: "sun-rise 1400ms var(--ease) 300ms both" }} />
      <g clipPath="url(#sea)" className="text-indigo">
        <rect x="0" y="178" width="320" height="82" fill="var(--bg)" />
        {wave(200, 0, 0.55)}
        {wave(220, -3, 0.4)}
        {wave(240, -6, 0.3)}
        {wave(260, -1.5, 0.22)}
      </g>
    </svg>
  );
}
