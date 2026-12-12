import Link from "next/link";
import { ArrowLeftIcon } from "@/components/icons";
import { JaText } from "@/components/JaText";

export function PageHeader({
  title,
  subtitle,
  eyebrow,
  japanese,
  back,
}: {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  japanese?: string;
  back?: { href: string; label: string };
}) {
  return (
    <header className="mb-8 md:mb-10">
      {back && (
        <nav aria-label="Fil d'Ariane" className="mb-3">
          <Link href={back.href} className="inline-flex min-h-9 items-center gap-1.5 rounded-full pr-3 text-sm text-muted transition-colors hover:text-ink">
            <ArrowLeftIcon size={16} />
            {back.label.replace(/^←\s*/, "")}
          </Link>
        </nav>
      )}
      {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
      <h1 className="text-[2rem] leading-tight font-bold sm:text-[2.6rem]">{title}</h1>
      {japanese && (
        <p lang="ja" className="mt-1 font-jp text-xl text-muted sm:text-2xl">
          <JaText text={japanese} />
        </p>
      )}
      {subtitle && (
        <p className="mt-3 max-w-2xl text-[1.05rem] text-muted">
          <JaText text={subtitle} />
        </p>
      )}
    </header>
  );
}
