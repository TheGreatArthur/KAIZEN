import { getVocabulary } from "@/content";
import { VOCABULARY_DRAWINGS } from "@/content/vocabulary-drawings";
import type { JapaneseText, LessonSection } from "@/types/content";
import { JaText } from "@/components/JaText";
import { SpeakButton } from "@/components/SpeakButton";
import { Drawing } from "@/features/illustrations/Drawing";
import { Illustration } from "@/features/illustrations/Scene";

const HAS_KANA = /[぀-ヿ]/u;

function JapaneseLine({ item, size = "text-lg" }: { item: JapaneseText; size?: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <span lang="ja" className={`font-jp ${size}`}>
          <JaText text={item.japanese} romaji={!item.romaji} />
        </span>
        <SpeakButton text={item.japanese} compact />
      </span>
      {item.romaji && <span className="romaji text-sm text-muted">{item.romaji}</span>}
      {item.french && <span className="text-sm text-muted">{item.french}</span>}
    </div>
  );
}

function Body({ section }: { section: LessonSection }) {
  switch (section.kind) {
    case "explanation":
      return (
        <div className="prose-lesson">
          {section.paragraphs.map((p, i) => (
            <p key={i}>
              <JaText text={p} />
            </p>
          ))}
        </div>
      );
    case "grammar":
      return (
        <div className="flex flex-col gap-4">
          <ul className="flex flex-col gap-1.5 rounded-2xl border-l-[3px] border-accent bg-accent-soft/60 px-4 py-3">
            {section.rules.map((r, i) => (
              <li key={i} className="font-jp">
                <JaText text={r} />
              </li>
            ))}
          </ul>
          {section.examples.length > 0 && (
            <ul className="flex flex-col divide-y divide-line">
              {section.examples.map((e, i) => (
                <li key={i} className="py-2.5 first:pt-0 last:pb-0">
                  <JapaneseLine item={e} />
                </li>
              ))}
            </ul>
          )}
        </div>
      );
    case "examples":
      return (
        <ul className="flex flex-col divide-y divide-line">
          {section.items.map((e, i) => (
            <li key={i} className="py-2.5 first:pt-0 last:pb-0">
              <JapaneseLine item={e} />
            </li>
          ))}
        </ul>
      );
    case "dialogue": {
      const speakers = [...new Set(section.lines.map((l) => l.speaker))];
      return (
        <div className="flex flex-col gap-3">
          {section.context && (
            <p className="text-sm text-muted">
              <JaText text={section.context} />
            </p>
          )}
          <ol className="flex flex-col gap-2.5">
            {section.lines.map((l, i) => {
              const right = speakers.indexOf(l.speaker) % 2 === 1;
              return (
                <li key={i} className={`flex flex-col gap-1 ${right ? "items-end text-right" : "items-start"}`}>
                  <span lang="ja" className="px-1 font-jp text-xs font-semibold text-muted">
                    <JaText text={l.speaker} />
                  </span>
                  <div
                    className={`max-w-[92%] rounded-3xl px-4 py-2.5 sm:max-w-[80%] ${right ? "rounded-br-lg bg-accent-soft" : "rounded-bl-lg bg-card-muted"}`}
                  >
                    <JapaneseLine item={l} size="text-base" />
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      );
    }
    case "table": {
      // Tables that already spell the readings (romaji column or latin in the cell) get no extra line.
      const spelled = section.columns.some((c) => /romaji/i.test(c));
      return (
        <div className="-mx-1 overflow-x-auto px-1">
          <table className="w-full min-w-max border-separate border-spacing-0 text-sm">
            {section.caption && <caption className="mb-2 text-left text-muted">{section.caption}</caption>}
            <thead>
              <tr>
                {section.columns.map((c) => (
                  <th key={c} scope="col" className="border-b border-line px-3 py-2 text-left text-xs font-semibold tracking-wide text-muted uppercase">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {section.rows.map((r, i) => (
                <tr key={i} className="even:bg-card-muted/60">
                  {r.map((cell, k) => (
                    <td
                      key={k}
                      lang={HAS_KANA.test(cell) ? "ja" : undefined}
                      className={`px-3 py-2 align-top first:rounded-l-xl last:rounded-r-xl ${HAS_KANA.test(cell) ? "font-jp text-base" : ""}`}
                    >
                      <JaText text={cell} romaji={!spelled && !/[a-zâêîôû]/i.test(cell)} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    case "vocabulary":
      return (
        <ul className="grid gap-2 sm:grid-cols-2">
          {section.vocabularyIds.map((id) => {
            const v = getVocabulary(id);
            if (!v) return null;
            const drawing = VOCABULARY_DRAWINGS[id];
            return (
              <li key={id} className="flex items-center gap-3 rounded-2xl bg-card-muted px-3 py-2.5">
                {drawing ? (
                  <Drawing name={drawing} size={40} className="shrink-0" />
                ) : (
                  <span aria-hidden className="size-10 shrink-0 rounded-xl border border-dashed border-line" />
                )}
                <span className="flex min-w-0 flex-col">
                  <span className="flex flex-wrap items-center gap-x-2">
                    <span lang="ja" className="font-jp text-lg">
                      <JaText text={v.japanese} romaji={!v.romaji} />
                    </span>
                    <SpeakButton text={v.reading} compact />
                  </span>
                  {v.romaji && <span className="romaji text-xs text-muted">{v.romaji}</span>}
                  <span className="text-sm">{v.french}</span>
                </span>
              </li>
            );
          })}
        </ul>
      );
    case "illustration":
      return (
        <div className="flex flex-col gap-2">
          <Illustration illustration={section.illustration} />
          {section.illustration.caption && (
            <p className="text-sm text-muted">
              <JaText text={section.illustration.caption} />
            </p>
          )}
        </div>
      );
    case "note":
      return (
        <p
          className={`rounded-2xl border-l-[3px] px-4 py-3 text-sm ${section.tone === "warning" ? "border-warning bg-warning-soft" : "border-indigo bg-card-muted"}`}
        >
          <JaText text={section.text} />
        </p>
      );
  }
}

/** Strips page references such as "(p25)" kept in some titles of the source. */
const cleanTitle = (title: string) => title.replace(/\s*\(p\.?\s?\d+(?:[-–]\d+)?\)/g, "");

export function LessonSections({ sections }: { sections: LessonSection[] }) {
  return (
    <div className="flex flex-col gap-4">
      {sections.map((s) => (
        <section key={s.id} id={s.id} aria-labelledby={`h-${s.id}`} className="card scroll-mt-24 p-4 sm:p-6">
          <h2 id={`h-${s.id}`} className="mb-4 font-display text-lg font-semibold tracking-tight">
            <JaText text={cleanTitle(s.title)} />
          </h2>
          <Body section={s} />
        </section>
      ))}
    </div>
  );
}
