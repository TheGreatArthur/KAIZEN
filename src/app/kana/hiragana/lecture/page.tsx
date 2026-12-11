import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { ReadingExercise } from "@/features/kana/reading/ReadingExercise";

export const metadata: Metadata = { title: "Lecture des hiragana" };

export default function HiraganaReadingPage() {
  return (
    <>
      <PageHeader title="Lecture des hiragana" back={{ href: "/kana/hiragana", label: "← Hiragana" }} subtitle="Choisissez l'exercice et les colonnes." />
      <ReadingExercise script="hiragana" />
    </>
  );
}
