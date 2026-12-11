import catalogue from "@/content/drawings.json";

export type DrawingKey = keyof typeof catalogue;

export const isDrawingKey = (key: string): key is DrawingKey => key in catalogue;

/** Flat drawing from the local Fluent Emoji set (public/drawings). Decorative unless `label` is given. */
export function Drawing({ name, size = 56, label, className = "" }: { name: string; size?: number; label?: string; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/drawings/${name}.svg`}
      alt={label ?? ""}
      aria-hidden={label ? undefined : true}
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      draggable={false}
      className={`select-none ${className}`}
      style={{ width: size, height: size }}
    />
  );
}
