import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { CalligraphyExercise } from "@/features/kana/handwriting/CalligraphyExercise";

export const metadata: Metadata = { title: "Écriture des hiragana" };

export default function HiraganaWritingPage() {
  return (
    <>
      <PageHeader
        title="Écriture des hiragana"
        back={{ href: "/kana/hiragana", label: "← Hiragana" }}
        subtitle="Tracez au doigt, au stylet ou à la souris. Mode guidé (modèle et flèche du trait suivant) ou libre."
      />
      <CalligraphyExercise script="hiragana" />
    </>
  );
}
