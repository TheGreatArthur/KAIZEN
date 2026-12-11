import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { KanaTable } from "@/features/kana/KanaTable";

export const metadata: Metadata = { title: "Katakana" };

export default function KatakanaPage() {
  return (
    <>
      <PageHeader
        title="Katakana ア"
        back={{ href: "/kana", label: "← Kana" }}
        subtitle="Syllabaire des mots d'origine étrangère, des noms étrangers et des onomatopées."
      />
      <div className="mb-6 flex flex-wrap gap-2">
        <Link href="/kana/katakana/lecture" className="btn-primary">
          Lecture
        </Link>
        <Link href="/kana/katakana/ecriture" className="btn">
          Écriture
        </Link>
      </div>
      <KanaTable script="katakana" />
    </>
  );
}
