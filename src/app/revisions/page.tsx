import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { RomajiScope } from "@/features/lessons/RomajiScope";
import { ReviewSession } from "@/features/review/ReviewSession";

export const metadata: Metadata = { title: "Révisions" };

export default function ReviewPage() {
  return (
    <>
      <PageHeader title="Révisions" subtitle="Vos erreurs reviennent au bon moment." />
      <RomajiScope>
        <ReviewSession />
      </RomajiScope>
    </>
  );
}
