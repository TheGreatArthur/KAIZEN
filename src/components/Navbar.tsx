"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export const NAV_ITEMS = [
  { href: "/", label: "Accueil", glyph: "家", exact: true },
  { href: "/cours", label: "Cours", glyph: "課" },
  { href: "/kana", label: "Kana", glyph: "あ" },
  { href: "/revisions", label: "Révisions", glyph: "復" },
  { href: "/progression", label: "Progrès", glyph: "進" },
] as const;

function isActive(pathname: string, item: { href: string; exact?: boolean }) {
  return "exact" in item && item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);
}

/** Top bar on every screen (logo + settings), side links from `md`, fixed bottom tab bar on phones. */
export function Navbar() {
  const pathname = usePathname();
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-line bg-bg/95">
        <nav aria-label="Navigation principale" className="mx-auto flex h-14 max-w-6xl items-center gap-2 px-4 sm:px-6">
          <Link href="/" className="mr-auto flex min-h-11 items-center gap-2 font-semibold">
            <span aria-hidden className="grid h-8 w-8 place-items-center rounded-md bg-accent-fill font-jp text-on-accent">
              改
            </span>
            Kaizen
          </Link>
          <ul className="hidden items-center gap-1 md:flex">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(pathname, item) ? "page" : undefined}
                  className={`flex min-h-11 items-center rounded-md px-3 text-sm ${isActive(pathname, item) ? "bg-accent-soft font-semibold text-accent-ink" : "hover:bg-card-muted"}`}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href="/parametres"
            aria-current={pathname.startsWith("/parametres") ? "page" : undefined}
            className={`flex min-h-11 items-center rounded-md px-3 text-sm ${pathname.startsWith("/parametres") ? "bg-accent-soft font-semibold text-accent-ink" : "hover:bg-card-muted"}`}
          >
            Paramètres
          </Link>
        </nav>
      </header>
      <nav
        aria-label="Navigation mobile"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-card md:hidden"
        style={{ paddingBottom: "var(--safe-bottom)" }}
      >
        <ul className="grid grid-cols-5">
          {NAV_ITEMS.map((item) => {
            const active = isActive(pathname, item);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-14 flex-col items-center justify-center gap-0.5 text-[0.7rem] ${active ? "font-semibold text-accent-ink" : "text-muted"}`}
                >
                  <span aria-hidden className="font-jp text-lg leading-none">
                    {item.glyph}
                  </span>
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
