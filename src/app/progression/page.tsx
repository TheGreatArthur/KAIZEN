import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { ProgressOverview } from "@/features/progress/ui/ProgressOverview";

export const metadata: Metadata = { title: "Progression" };

export default function ProgressPage() {
  return (
    <>
      <PageHeader title="Progression" />
      <ProgressOverview />
    </>
  );
}
