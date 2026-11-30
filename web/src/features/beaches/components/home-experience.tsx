"use client";

import { ArrowRight, Compass, Search } from "lucide-react";
import { type KeyboardEvent, useState } from "react";
import { BeachQuickLinks } from "@/features/beaches/components/beach-quick-links";
import { BeachSearch } from "@/features/beaches/components/beach-search";
import { RecommendationForm } from "@/features/recommendations/components/recommendation-form";
import { cn } from "@/lib/utils";
import type { Beach } from "@/types/api";

export function HomeExperience({
  beaches,
  today,
  initialMode,
  error,
}: {
  beaches: Beach[];
  today: string;
  initialMode: "search" | "recommendation";
  error?: string;
}) {
  const [mode, setMode] = useState(initialMode);

  function handleTabKeys(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const next = mode === "search" ? "recommendation" : "search";
    setMode(next);
    document.getElementById(`tab-${next}`)?.focus();
  }

  return (
    <>
      <div className="mt-7 flex justify-center sm:mt-9" role="tablist" aria-label="Como encontrar uma praia">
        <button
          id="tab-search"
          type="button"
          role="tab"
          aria-selected={mode === "search"}
          aria-controls="search-panel"
          tabIndex={mode === "search" ? 0 : -1}
          onClick={() => setMode("search")}
          onKeyDown={handleTabKeys}
          className={cn(
            "flex min-h-12 cursor-pointer items-center gap-2 whitespace-nowrap rounded-t-xl border-b-2 px-2 text-[13px] transition-colors duration-200 hover:bg-muted hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:px-6 sm:text-sm",
            mode === "search" ? "border-brand font-bold text-brand" : "border-transparent font-medium text-secondary-text",
          )}
        >
          <Search className="size-4" aria-hidden="true" /> Buscar praia
        </button>
        <button
          id="tab-recommendation"
          type="button"
          role="tab"
          aria-selected={mode === "recommendation"}
          aria-controls="recommendation-panel"
          tabIndex={mode === "recommendation" ? 0 : -1}
          onClick={() => setMode("recommendation")}
          onKeyDown={handleTabKeys}
          className={cn(
            "flex min-h-12 cursor-pointer items-center gap-2 whitespace-nowrap rounded-t-xl border-b-2 px-2 text-[13px] transition-colors duration-200 hover:bg-muted hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:px-6 sm:text-sm",
            mode === "recommendation" ? "border-brand font-bold text-brand" : "border-transparent font-medium text-secondary-text",
          )}
        >
          <Compass className="size-4" aria-hidden="true" /> Quero recomendação
        </button>
      </div>

      <div className="mt-5 sm:mt-6">
        <div
          key={mode}
          className="animate-in fade-in slide-in-from-bottom-2 duration-300 ease-out motion-reduce:animate-none"
        >
          {mode === "search" ? (
            <div id="search-panel" role="tabpanel" aria-labelledby="tab-search">
              <BeachSearch beaches={beaches} error={error} />
              <BeachQuickLinks beaches={beaches} />
              <section className="mt-8 rounded-2xl bg-lime p-5 text-left sm:mt-10 sm:flex sm:items-center sm:justify-between sm:gap-8 sm:p-6">
                <div>
                  <h2 className="text-xl font-extrabold tracking-tight text-brand">Não sabe onde ir?</h2>
                  <p className="mt-1 max-w-xl text-sm leading-6 text-brand">
                    Diga o que você quer fazer e quando. Nós comparamos as condições das praias.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setMode("recommendation");
                    document.getElementById("tab-recommendation")?.focus();
                  }}
                  className="mt-4 inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-brand px-5 text-sm font-semibold text-white transition-colors hover:bg-[#10452a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:mt-0"
                >
                  Encontrar uma praia <ArrowRight className="size-4" aria-hidden="true" />
                </button>
              </section>
            </div>
          ) : (
            <div id="recommendation-panel" role="tabpanel" aria-labelledby="tab-recommendation" className="mx-auto max-w-2xl">
              <RecommendationForm today={today} />
            </div>
          )}
        </div>
      </div>
    </>
  );
}
