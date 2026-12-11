import type { Metadata, Viewport } from "next";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Kaizen : cours de japonais niveau 1", template: "%s | Kaizen" },
  description: "Cours de japonais niveau 1 : leçons, exercices corrigés, micro-examens, hiragana et katakana.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className="h-full antialiased">
      <body className="flex min-h-full flex-col font-sans">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-card focus:px-4 focus:py-2"
        >
          Aller au contenu
        </a>
        <Navbar />
        <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 pb-8 pt-6 sm:px-6 md:pb-10">
          {children}
        </main>
        <div className="pb-[calc(3.5rem+var(--safe-bottom))] md:pb-0">
          <Footer />
        </div>
      </body>
    </html>
  );
}
