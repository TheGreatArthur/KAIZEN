import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { SettingsPanel } from "@/features/progress/ui/SettingsPanel";

export const metadata: Metadata = { title: "Paramètres" };

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Paramètres" />
      <SettingsPanel />
    </>
  );
}
