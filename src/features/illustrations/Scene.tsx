import type { Illustration as IllustrationData, Scene as SceneData, SceneItem } from "@/types/content";
import { AnalogClock } from "./AnalogClock";
import { Calendar } from "./Calendar";
import { Drawing } from "./Drawing";
import { Money } from "./Money";
import { JaText } from "@/components/JaText";

function Tile({ item, size }: { item: SceneItem; size: number }) {
  return (
    <li className="relative flex flex-col items-center gap-2 rounded-2xl bg-card-muted px-2 py-3 text-center">
      {item.n !== undefined && <span className="absolute top-1.5 left-2 text-[0.7rem] font-semibold text-faint tabular-nums">{item.n}</span>}
      <span className="flex items-center justify-center gap-1.5">
        {item.drawings.map((d, i) => (
          <Drawing key={`${d}-${i}`} name={d} size={item.drawings.length > 2 ? size * 0.72 : size} className="drawing-float" />
        ))}
        {item.clock && <AnalogClock time={item.clock} size={size * 0.95} />}
      </span>
      {item.ja && (
        <span lang="ja" className="font-jp text-[0.95rem] leading-tight">
          <JaText text={item.ja} />
        </span>
      )}
      {item.fr && <span className="text-xs leading-tight text-muted">{item.fr}</span>}
      {item.tag && <span className="chip whitespace-nowrap bg-card! font-semibold text-ink! tabular-nums shadow-sm">{item.tag}</span>}
    </li>
  );
}

function Bubble({ text, side }: { text: string; side: "left" | "right" }) {
  return (
    <span
      lang="ja"
      className={`relative max-w-[11rem] rounded-2xl bg-card px-3 py-2 font-jp text-sm leading-snug shadow-sm ring-1 ring-line ${side === "left" ? "rounded-bl-md" : "rounded-br-md"}`}
    >
      <JaText text={text} />
    </span>
  );
}

export function Scene({ scene }: { scene: SceneData }) {
  switch (scene.kind) {
    case "tiles": {
      const cols =
        scene.layout === "pairs" ? "grid-cols-2" : scene.layout === "row" ? "grid-flow-col auto-cols-fr" : "grid-cols-[repeat(auto-fill,minmax(6.5rem,1fr))]";
      const size = scene.items.length <= 3 ? 64 : 52;
      return (
        <ul className={`grid gap-2 ${cols}`}>
          {scene.items.map((item, i) => (
            <Tile key={i} item={item} size={size} />
          ))}
        </ul>
      );
    }
    case "calendar":
      return <Calendar {...scene} />;
    case "money":
      return <Money />;
    case "conversation":
      return (
        <div className="flex items-end justify-center gap-4 sm:gap-10">
          {[
            { ...scene.left, side: "left" as const },
            { ...scene.right, side: "right" as const },
          ].map((p) => (
            <div key={p.side} className={`flex flex-col gap-2 ${p.side === "left" ? "items-start" : "items-end"}`}>
              {p.says && <Bubble text={p.says} side={p.side} />}
              <Drawing name={p.drawing} size={76} className={p.side === "right" ? "-scale-x-100" : ""} />
              {p.name && (
                <span lang="ja" className="font-jp text-xs text-muted">
                  <JaText text={p.name} />
                </span>
              )}
            </div>
          ))}
        </div>
      );
  }
}

/** Scene when there is one, otherwise the crop of the PDF. The description is kept for screen readers. */
export function Illustration({ illustration, compact = false }: { illustration: IllustrationData; compact?: boolean }) {
  if (illustration.scene)
    return (
      <figure className={compact ? "" : "py-1"}>
        <Scene scene={illustration.scene} />
        <figcaption className="sr-only">{illustration.alt}</figcaption>
      </figure>
    );
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={illustration.src} alt={illustration.alt} className="max-h-80 w-auto rounded-2xl" loading="lazy" />
  );
}
