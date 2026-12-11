import Link from "next/link";
import { LESSONS } from "@/content";
import { HomeDashboard } from "@/features/progress/ui/HomeDashboard";

export default function HomePage() {
  const available = LESSONS.filter((l) => l.status === "available");
  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-3xl font-bold">
          Japonais niveau 1{" "}
          <span lang="ja" className="font-jp text-2xl font-normal">
            にほんご
          </span>
        </h1>
        <p className="mt-2 max-w-2xl text-muted">
          Le cours complet du support « Japonais niveau 1 » : prononciation, salutations et {available.length - 2} leçons, avec exercices corrigés,
          micro-examens, hiragana et katakana.
        </p>
      </header>
      <HomeDashboard />
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { href: "/cours", title: "Cours", text: "Leçons dans l'ordre du support, vocabulaire, grammaire, dialogues." },
          { href: "/kana", title: "Kana", text: "Hiragana et katakana : lecture (QCM, saisie, mots) et écriture guidée." },
          { href: "/revisions", title: "Révisions", text: "Répétition espacée des erreurs, du vocabulaire et des kana." },
          { href: "/progression", title: "Progression", text: "Leçons terminées, scores d'examen, kana maîtrisés." },
        ].map((c) => (
          <li key={c.href}>
            <Link href={c.href} className="card flex h-full flex-col gap-1 p-4 hover:bg-card-muted">
              <span className="font-semibold">{c.title}</span>
              <span className="text-sm text-muted">{c.text}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
