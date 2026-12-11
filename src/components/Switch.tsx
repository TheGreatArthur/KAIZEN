"use client";

/** iOS-style switch: a real checkbox, so keyboard and screen readers work as usual. */
export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (value: boolean) => void; label: string }) {
  return (
    <label className="inline-flex min-h-11 cursor-pointer items-center gap-3 text-sm select-none">
      <input type="checkbox" role="switch" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span
        aria-hidden
        className="relative h-[1.9rem] w-[3.1rem] shrink-0 rounded-full bg-card-muted ring-1 ring-line transition-colors duration-300 peer-checked:bg-success peer-checked:ring-transparent peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent after:absolute after:top-[0.15rem] after:left-[0.15rem] after:h-[1.6rem] after:w-[1.6rem] after:rounded-full after:bg-white after:shadow-[0_2px_6px_rgb(0_0_0/0.25)] after:transition-transform after:duration-300 after:ease-[var(--ease)] peer-checked:after:translate-x-[1.2rem]"
      />
      {label}
    </label>
  );
}
