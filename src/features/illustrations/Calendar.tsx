import type { CSSProperties } from "react";

const LABELS = {
  ja: ["日", "月", "火", "水", "木", "金", "土"],
  en: ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"],
};

/** Month grid starting on Sunday, Sundays in red, circled days drawn with a brush ring. */
export function Calendar({
  title,
  firstWeekday,
  days,
  circled,
  labels,
}: {
  title: string;
  firstWeekday: number;
  days: number;
  circled: number[];
  labels: "ja" | "en";
}) {
  const cells: (number | null)[] = [...Array.from({ length: firstWeekday }, () => null), ...Array.from({ length: days }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);
  return (
    <div className="w-full max-w-md">
      <p className="mb-3 text-center font-semibold tracking-tight">{title}</p>
      <div className="grid grid-cols-7 gap-1 text-center text-sm">
        {LABELS[labels].map((l, i) => (
          <span
            key={l}
            lang={labels}
            className={`pb-1 text-[0.7rem] font-semibold ${i === 0 ? "text-accent-ink" : i === 6 ? "text-indigo" : "text-muted"} ${labels === "ja" ? "font-jp" : ""}`}
          >
            {l}
          </span>
        ))}
        {cells.map((d, i) => (
          <span
            key={i}
            className={`relative grid aspect-square place-items-center rounded-xl tabular-nums ${d ? "bg-card-muted" : ""} ${i % 7 === 0 && d ? "text-accent-ink" : ""} ${i % 7 === 6 && d ? "text-indigo" : ""}`}
          >
            {d}
            {d !== null && circled.includes(d) && (
              <svg viewBox="0 0 40 40" className="pointer-events-none absolute inset-0 h-full w-full" aria-label="jour entouré">
                <circle
                  cx="20"
                  cy="20"
                  r="15"
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  pathLength={1}
                  className="draw"
                  style={{ "--len": 1, "--delay": "400ms", transform: "rotate(-100deg)", transformOrigin: "center" } as CSSProperties}
                />
              </svg>
            )}
          </span>
        ))}
      </div>
    </div>
  );
}
