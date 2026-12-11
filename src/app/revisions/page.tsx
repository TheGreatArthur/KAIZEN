import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { ReviewSession } from "@/features/review/ReviewSession";

export const metadata: Metadata = { title: "Révisions" };

export default function ReviewPage() {
  return (
    <>
      <PageHeader title="Révisions" subtitle="Erreurs d'exercices et d'examens, vocabulaire, grammaire et kana, par répétition espacée." />
      <ReviewSession />
    </>
  );
}
