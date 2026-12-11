import type { CSSProperties, ReactNode } from "react";

/** Circular progress, animated from empty on mount. */
export function ProgressRing({
  value,
  size = 64,
  stroke = 6,
  tone = "accent",
  label,
  children,
}: {
  value: number;
  size?: number;
  stroke?: number;
  tone?: "accent" | "gold" | "success";
  label: string;
  children?: ReactNode;
}) {
  const pct = Math.max(0, Math.min(1, value));
  const color = tone === "gold" ? "var(--gold)" : tone === "success" ? "var(--success)" : "var(--accent)";
  const r = (size - stroke) / 2;
  const style = { "--len": 1, "--dur": "1100ms", strokeDasharray: `${pct} 1` } as CSSProperties;
  return (
    <div role="img" aria-label={label} className="relative inline-grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--surface-muted)" strokeWidth={stroke} />
        {pct > 0 && (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
            pathLength={1}
            className="ring-fill"
            style={style}
          />
        )}
      </svg>
      {children && <span className="absolute inset-0 grid place-items-center text-sm font-semibold tabular-nums">{children}</span>}
    </div>
  );
}
