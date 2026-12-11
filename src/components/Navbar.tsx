"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookIcon, ChartIcon, GearIcon, HomeIcon, KanaIcon, ReviewIcon } from "@/components/icons";
import { LogoMark } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";

export const NAV_ITEMS = [
  { href: "/", label: "Accueil", Icon: HomeIcon, exact: true },
  { href: "/cours", label: "Cours", Icon: BookIcon },
  { href: "/kana", label: "Kana", Icon: KanaIcon },
  { href: "/revisions", label: "Révisions", Icon: ReviewIcon },
  { href: "/progression", label: "Progrès", Icon: ChartIcon },
] as const;

function isActive(pathname: string, item: { href: string; exact?: boolean }) {
  return "exact" in item && item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);
}

/** Floating glass bar on every screen, links from `md`, glass tab bar at the bottom on phones. */
export function Navbar() {
  const pathname = usePathname();
  return (
    <>
      <header className="sticky top-0 z-30 px-3 pt-[max(0.5rem,env(safe-area-inset-top))] sm:px-5">
        <nav aria-label="Navigation principale" className="glass mx-auto flex h-14 max-w-6xl items-center gap-1 rounded-full! pl-3 pr-2">
          <Link href="/" className="mr-auto flex min-h-11 items-center gap-2.5 rounded-full pr-3 text-[1.05rem] font-semibold tracking-tight">
            <LogoMark size={30} />
            Kaizen
            <span lang="ja" className="hidden font-jp text-sm font-normal text-muted sm:inline">
              改善
            </span>
          </Link>
          <ul className="hidden items-center gap-0.5 md:flex">
            {NAV_ITEMS.map((item) => {
              const active = isActive(pathname, item);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`flex min-h-10 items-center rounded-full px-3.5 text-sm transition-colors duration-200 ${active ? "bg-accent-soft font-semibold text-accent-ink" : "text-muted hover:bg-card-muted hover:text-ink"}`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
          <ThemeToggle />
          <Link
            href="/parametres"
            aria-label="Paramètres"
            aria-current={pathname.startsWith("/parametres") ? "page" : undefined}
            className={`grid h-10 w-10 place-items-center rounded-full transition-colors ${pathname.startsWith("/parametres") ? "bg-accent-soft text-accent-ink" : "text-muted hover:bg-card-muted hover:text-ink"}`}
          >
            <GearIcon size={20} />
          </Link>
        </nav>
      </header>
      <nav aria-label="Navigation mobile" className="fixed inset-x-3 bottom-[max(0.6rem,var(--safe-bottom))] z-30 md:hidden">
        <ul className="glass grid grid-cols-5 rounded-[1.6rem]! p-1">
          {NAV_ITEMS.map(({ href, label, Icon, ...rest }) => {
            const active = isActive(pathname, { href, ...rest });
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-13 flex-col items-center justify-center gap-0.5 rounded-[1.3rem] text-[0.68rem] font-medium transition-all duration-300 ${active ? "bg-accent-soft text-accent-ink" : "text-muted"}`}
                >
                  <Icon size={22} strokeWidth={active ? 2.1 : 1.7} />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
