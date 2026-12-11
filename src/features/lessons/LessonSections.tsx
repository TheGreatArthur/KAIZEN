import { getVocabulary } from "@/content";
import type { JapaneseText, LessonSection } from "@/types/content";
import { SpeakButton } from "@/components/SpeakButton";

function Source({ section }: { section: LessonSection }) {
  if (section.source.origin !== "pdf") return <p className="mt-2 text-xs text-muted">Complément ajouté par l&apos;application.</p>;
  return <p className="mt-2 text-xs text-muted">PDF p. {section.source.pages.join(", ")}</p>;
}

function JapaneseLine({ item }: { item: JapaneseText }) {
  return (
    <div className="flex flex-col">
      <span className="flex flex-wrap items-center gap-2">
        <span lang="ja" className="font-jp text-lg">
          {item.japanese}
        </span>
        <SpeakButton text={item.japanese} label="Écouter" className="min-h-9 px-2 py-0 text-xs" />
      </span>
      {item.romaji && <span className="romaji text-sm text-muted">{item.romaji}</span>}
      {item.french && <span className="text-sm">{item.french}</span>}
    </div>
  );
}

function Body({ section }: { section: LessonSection }) {
  switch (section.kind) {
    case "explanation":
      return (
        <div className="prose-lesson">
          {section.paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      );
    case "grammar":
      return (
        <div className="flex flex-col gap-3">
          <ul className="flex flex-col gap-1 rounded-md bg-card-muted p-3">
            {section.rules.map((r, i) => (
              <li key={i} className="font-jp">
                {r}
              </li>
            ))}
          </ul>
          {section.examples.length > 0 && (
            <ul className="flex flex-col gap-3">
              {section.examples.map((e, i) => (
                <li key={i}>
                  <JapaneseLine item={e} />
                </li>
              ))}
            </ul>
          )}
        </div>
      );
    case "examples":
      return (
        <ul className="flex flex-col gap-3">
          {section.items.map((e, i) => (
            <li key={i}>
              <JapaneseLine item={e} />
            </li>
          ))}
        </ul>
      );
    case "dialogue":
      return (
        <div className="flex flex-col gap-3">
          {section.context && <p className="text-sm text-muted">{section.context}</p>}
          <dl className="flex flex-col gap-3">
            {section.lines.map((l, i) => (
              <div key={i} className="grid gap-1 sm:grid-cols-[8rem_minmax(0,1fr)]">
                <dt lang="ja" className="font-jp font-semibold">
                  {l.speaker}
                </dt>
                <dd>
                  <JapaneseLine item={l} />
                </dd>
              </div>
            ))}
          </dl>
        </div>
      );
    case "table":
      return (
        <div className="overflow-x-auto">
          <table className="w-full min-w-max border-collapse text-sm">
            {section.caption && <caption className="mb-2 text-left text-muted">{section.caption}</caption>}
            <thead>
              <tr>
                {section.columns.map((c) => (
                  <th key={c} scope="col" className="border-b border-line p-2 text-left">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {section.rows.map((r, i) => (
                <tr key={i} className="border-b border-line">
                  {r.map((cell, k) => (
                    <td key={k} lang={/[぀-ヿ]/u.test(cell) ? "ja" : undefined} className={`p-2 align-top ${/[぀-ヿ]/u.test(cell) ? "font-jp" : ""}`}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "vocabulary":
      return (
        <ul className="grid gap-2 sm:grid-cols-2">
          {section.vocabularyIds.map((id) => {
            const v = getVocabulary(id);
            if (!v) return null;
            return (
              <li key={id} className="flex flex-col rounded-md border border-line p-2">
                <span className="flex flex-wrap items-center gap-2">
                  <span lang="ja" className="font-jp text-lg">
                    {v.japanese}
                  </span>
                  <SpeakButton text={v.reading} label="Écouter" className="min-h-9 px-2 py-0 text-xs" />
                </span>
                {v.romaji && <span className="romaji text-sm text-muted">{v.romaji}</span>}
                <span className="text-sm">{v.french}</span>
              </li>
            );
          })}
        </ul>
      );
    case "illustration":
      return (
        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={section.illustration.src} alt={section.illustration.alt} className="max-h-[28rem] w-auto rounded-md border border-line" loading="lazy" />
          {section.illustration.caption && <figcaption className="mt-1 text-sm text-muted">{section.illustration.caption}</figcaption>}
        </figure>
      );
    case "note":
      return (
        <p className={`rounded-md border-l-4 p-3 text-sm ${section.tone === "warning" ? "border-warning bg-warning-soft" : "border-accent bg-card-muted"}`}>
          {section.text}
        </p>
      );
  }
}

export function LessonSections({ sections }: { sections: LessonSection[] }) {
  return (
    <div className="flex flex-col gap-4">
      {sections.map((s) => (
        <section key={s.id} id={s.id} aria-labelledby={`h-${s.id}`} className="card scroll-mt-20 p-4 sm:p-5">
          <h2 id={`h-${s.id}`} className="mb-3 text-lg font-semibold">
            {s.title}
          </h2>
          <Body section={s} />
          <Source section={s} />
        </section>
      ))}
    </div>
  );
}
