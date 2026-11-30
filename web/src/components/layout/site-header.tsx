import { Waves } from "lucide-react";
import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="border-b border-transparent bg-white">
      <div className="content-container flex h-16 items-center justify-between sm:h-[72px]">
        <Link
          href="/"
          aria-label="Praia Certa, página inicial"
          className="flex min-h-11 items-center gap-2 rounded-md text-brand focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <span className="flex size-8 items-center justify-center rounded-full bg-brand text-action">
            <Waves className="size-5" strokeWidth={2.4} aria-hidden="true" />
          </span>
          <span className="text-xl font-extrabold tracking-[-0.04em]">Praia Certa</span>
        </Link>
        <nav aria-label="Navegação principal" className="hidden items-center gap-7 text-sm font-semibold sm:flex">
          <Link
            href="/"
            className="flex min-h-11 items-center rounded-md text-brand underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            Buscar praia
          </Link>
          <Link
            href="/?modo=recomendacao"
            className="flex min-h-11 items-center rounded-md text-secondary-text underline-offset-4 hover:text-brand hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            Quero recomendação
          </Link>
        </nav>
      </div>
    </header>
  );
}
