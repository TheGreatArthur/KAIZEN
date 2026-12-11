import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { CalligraphyExercise } from "@/features/kana/handwriting/CalligraphyExercise";

export const metadata: Metadata = { title: "Écriture des katakana" };

export default function KatakanaWritingPage() {
  return (
    <>
      <PageHeader
        title="Écriture des katakana"
        back={{ href: "/kana/katakana", label: "← Katakana" }}
        subtitle="Tracez au doigt, au stylet ou à la souris. Mode guidé (modèle et flèche du trait suivant) ou libre."
      />
      <CalligraphyExercise script="katakana" />
    </>
  );
}
