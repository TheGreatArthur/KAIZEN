import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = { title: "Kana" };

const SCRIPTS = [
  { id: "hiragana", label: "Hiragana", glyph: "あ", text: "Mots japonais, particules (は, を, へ) et terminaisons des verbes." },
  { id: "katakana", label: "Katakana", glyph: "ア", text: "Mots étrangers (コーヒー, テレビ), noms de pays et de personnes étrangères." },
] as const;

export default function KanaPage() {
  return (
    <>
      <PageHeader title="Kana" subtitle="Les deux syllabaires, en lecture et en écriture, avec les mêmes exercices." />
      <ul className="grid gap-4 sm:grid-cols-2">
        {SCRIPTS.map((s) => (
          <li key={s.id} className="card flex flex-col gap-3 p-4">
            <h2 className="flex items-center gap-3 text-xl font-semibold">
              <span lang="ja" aria-hidden className="font-jp text-4xl">
                {s.glyph}
              </span>
              <Link href={`/kana/${s.id}`} className="underline-offset-2 hover:underline">
                {s.label}
              </Link>
            </h2>
            <p className="text-sm">{s.text}</p>
            <div className="flex flex-wrap gap-2">
              <Link href={`/kana/${s.id}/lecture`} className="btn-primary">
                Lecture
              </Link>
              <Link href={`/kana/${s.id}/ecriture`} className="btn">
                Écriture
              </Link>
              <Link href={`/kana/${s.id}`} className="btn">
                Tableau
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
