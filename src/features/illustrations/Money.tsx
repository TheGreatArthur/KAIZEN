/** Japanese coins and notes in circulation, drawn to relative scale. */
const COINS = [
  { value: 1, face: "#d9dde2", rim: "#9aa3ad", text: "#5b6470", size: 40, hole: false },
  { value: 5, face: "#e2bf5a", rim: "#a8842b", text: "#6f5312", size: 44, hole: true },
  { value: 10, face: "#c98b5a", rim: "#8c5530", text: "#5a3214", size: 46, hole: false },
  { value: 50, face: "#dfe3e7", rim: "#9aa3ad", text: "#5b6470", size: 42, hole: true },
  { value: 100, face: "#e7eaee", rim: "#a5adb6", text: "#55606c", size: 46, hole: false },
  { value: 500, face: "#e8c870", rim: "#b08a32", text: "#6a4d0d", size: 52, hole: false },
];

const NOTES = [
  { value: "1 000", kanji: "千円", color: "#4b6fa8" },
  { value: "5 000", kanji: "五千円", color: "#8a5aa6" },
  { value: "10 000", kanji: "壱万円", color: "#9a6b45" },
];

export function Money() {
  return (
    <div className="flex flex-col items-center gap-5">
      <ul className="flex flex-wrap items-end justify-center gap-3">
        {COINS.map((c) => (
          <li key={c.value} className="flex flex-col items-center gap-1.5">
            <svg width={c.size} height={c.size} viewBox="0 0 50 50" aria-hidden>
              <circle cx="25" cy="25" r="23.5" fill={c.face} stroke={c.rim} strokeWidth="2.5" />
              <circle cx="25" cy="25" r="19" fill="none" stroke={c.rim} strokeOpacity="0.45" strokeWidth="1" />
              {c.hole ? (
                <circle cx="25" cy="25" r="5.5" fill="var(--bg)" stroke={c.rim} strokeWidth="1.5" />
              ) : (
                <text x="25" y="30" textAnchor="middle" fontSize={c.value >= 100 ? 13 : 15} fontWeight="700" fill={c.text}>
                  {c.value}
                </text>
              )}
            </svg>
            <span className="text-xs text-muted tabular-nums">{c.value} 円</span>
          </li>
        ))}
      </ul>
      <ul className="flex flex-wrap justify-center gap-3">
        {NOTES.map((n) => (
          <li key={n.value} className="flex flex-col items-center gap-1.5">
            <svg width="118" height="58" viewBox="0 0 118 58" aria-hidden>
              <rect x="1" y="1" width="116" height="56" rx="5" fill={n.color} fillOpacity="0.16" stroke={n.color} strokeWidth="1.5" />
              <rect x="6" y="6" width="106" height="46" rx="3" fill="none" stroke={n.color} strokeOpacity="0.4" />
              <circle cx="84" cy="29" r="14" fill={n.color} fillOpacity="0.18" />
              <text x="12" y="25" fontSize="13" fontWeight="700" fill={n.color}>
                {n.value}
              </text>
              <text x="12" y="42" fontSize="11" fill={n.color} fontFamily="var(--font-jp)">
                {n.kanji}
              </text>
            </svg>
            <span className="text-xs text-muted tabular-nums">{n.value} 円</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
