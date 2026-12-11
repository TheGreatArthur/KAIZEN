import type { CSSProperties } from "react";

/** Analog clock whose hands sweep from 12:00 to the given time when it appears. */
export function AnalogClock({ time, size = 64 }: { time: string; size?: number }) {
  const [h, m] = time.split(":").map(Number);
  const minuteAngle = m * 6;
  const hourAngle = (h % 12) * 30 + m * 0.5;
  const hand = (angle: number) => ({ "--to": `${angle}deg`, transform: `rotate(${angle}deg)`, transformOrigin: "50px 50px" }) as CSSProperties;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label={`${h} h ${String(m).padStart(2, "0")}`} className="shrink-0">
      <circle cx="50" cy="50" r="46" fill="var(--surface-strong)" stroke="var(--hairline)" strokeWidth="2" />
      {Array.from({ length: 12 }, (_, i) => (
        <line
          key={i}
          x1="50"
          y1={i % 3 === 0 ? 9 : 11}
          x2="50"
          y2="16"
          stroke="currentColor"
          strokeOpacity={i % 3 === 0 ? 0.8 : 0.35}
          strokeWidth={i % 3 === 0 ? 3 : 2}
          strokeLinecap="round"
          transform={`rotate(${i * 30} 50 50)`}
        />
      ))}
      <line x1="50" y1="50" x2="50" y2="27" stroke="currentColor" strokeWidth="5" strokeLinecap="round" className="clock-hand" style={hand(hourAngle)} />
      <line x1="50" y1="50" x2="50" y2="16" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" className="clock-hand" style={hand(minuteAngle)} />
      <circle cx="50" cy="50" r="4.5" fill="var(--accent-fill)" />
    </svg>
  );
}
