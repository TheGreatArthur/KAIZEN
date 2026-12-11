import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { ReadingExercise } from "@/features/kana/reading/ReadingExercise";

export const metadata: Metadata = { title: "Lecture des katakana" };

export default function KatakanaReadingPage() {
  return (
    <>
      <PageHeader
        title="Lecture des katakana"
        back={{ href: "/kana/katakana", label: "← Katakana" }}
        subtitle="Choisissez un type d'exercice et les colonnes à travailler. La correction est immédiate."
      />
      <ReadingExercise script="katakana" />
    </>
  );
}
