import Link from "next/link";
import { HeroArt } from "@/components/HeroArt";
import { ArrowRightIcon, BookIcon, ChartIcon, KanaIcon, ReviewIcon } from "@/components/icons";
import { LESSONS } from "@/content";
import { HomeDashboard } from "@/features/progress/ui/HomeDashboard";

const TILES = [
  { href: "/cours", title: "Cours", text: "Leçons, dialogues, grammaire", Icon: BookIcon },
  { href: "/kana", title: "Kana", text: "Lire et tracer あ et ア", Icon: KanaIcon },
  { href: "/revisions", title: "Révisions", text: "Répétition espacée", Icon: ReviewIcon },
  { href: "/progression", title: "Progrès", text: "Scores et kana maîtrisés", Icon: ChartIcon },
];

export default function HomePage() {
  const lessons = LESSONS.filter((l) => l.status === "available" && l.number !== null).length;
  return (
    <div className="flex flex-col gap-8 md:gap-10">
      <section className="grid items-center gap-6 md:grid-cols-[1.1fr_1fr] md:gap-10">
        <div>
          <p className="eyebrow mb-3">Japonais · niveau 1</p>
          <h1 className="text-[2.5rem] leading-[1.05] font-bold sm:text-6xl">
            Kaizen
            <span lang="ja" className="mt-2 block font-jp text-[1.6rem] font-medium tracking-normal text-muted sm:text-4xl">
              かいぜん
            </span>
          </h1>
          <p className="mt-5 max-w-md text-lg text-muted">
            {lessons} leçons, les hiragana et les katakana, des exercices corrigés et un micro-examen par leçon.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Link href="/cours" className="btn-primary">
              Commencer le cours <ArrowRightIcon size={18} />
            </Link>
            <Link href="/kana/hiragana" className="btn">
              Hiragana
            </Link>
          </div>
        </div>
        <HeroArt className="order-first mx-auto w-full max-w-[14rem] text-ink sm:max-w-sm md:order-none md:max-w-md" />
      </section>

      <HomeDashboard />

      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {TILES.map(({ href, title, text, Icon }) => (
          <li key={href}>
            <Link href={href} className="card group flex h-full flex-col gap-3 p-4 sm:p-5">
              <span className="grid h-10 w-10 place-items-center rounded-2xl bg-accent-soft text-accent-ink transition-transform duration-300 group-hover:scale-110">
                <Icon size={21} />
              </span>
              <span>
                <span className="block font-semibold">{title}</span>
                <span className="text-sm text-muted">{text}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
