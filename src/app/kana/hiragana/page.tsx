import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { KanaTable } from "@/features/kana/KanaTable";

export const metadata: Metadata = { title: "Hiragana" };

export default function HiraganaPage() {
  return (
    <>
      <PageHeader title="Hiragana あ" back={{ href: "/kana", label: "← Kana" }} subtitle="Syllabaire de base : mots japonais, particules et terminaisons." />
      <div className="mb-6 flex flex-wrap gap-2">
        <Link href="/kana/hiragana/lecture" className="btn-primary">
          Lecture
        </Link>
        <Link href="/kana/hiragana/ecriture" className="btn">
          Écriture
        </Link>
      </div>
      <KanaTable script="hiragana" />
    </>
  );
}
