"use client";

import { ArrowUpRight, Clock3, MapPin } from "lucide-react";
import Link from "next/link";
import { product } from "@/config/product";
import { useRecentBeaches } from "@/features/beaches/hooks/use-recent-beaches";
import { popularBeaches } from "@/features/beaches/lib/search";
import type { Beach } from "@/types/api";

export function BeachQuickLinks({ beaches }: { beaches: Beach[] }) {
  const { recentBeaches } = useRecentBeaches(beaches);
  const showingRecent = recentBeaches.length > 0;
  const items = showingRecent ? recentBeaches.slice(0, 4) : popularBeaches(beaches, product.popularSlugs);

  if (!items.length) return null;

  return (
    <section aria-labelledby="quick-links-title" className="mt-8 text-left sm:mt-10">
      <h2 id="quick-links-title" className="flex items-center gap-2 text-sm font-semibold text-secondary-text">
        {showingRecent ? <Clock3 className="size-4" aria-hidden="true" /> : <MapPin className="size-4" aria-hidden="true" />}
        {showingRecent ? "Suas buscas recentes" : "Praias populares"}
      </h2>
      <ul className="mt-2 divide-y divide-border border-b border-border sm:grid sm:grid-cols-2 sm:gap-x-8 sm:divide-y-0 sm:border-b-0">
        {items.map((beach) => (
          <li key={beach.slug} className="border-border sm:border-b">
            <Link
              href={`/praias/${beach.slug}`}
              className="group flex min-h-[68px] items-center justify-between gap-4 rounded-lg py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <span>
                <span className="block font-semibold text-brand">{beach.nome}</span>
                <span className="mt-0.5 block text-sm text-secondary-text">
                  {[beach.municipio, beach.regiao].filter(Boolean).join(" · ")}
                </span>
              </span>
              <ArrowUpRight className="size-5 shrink-0 text-brand transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
