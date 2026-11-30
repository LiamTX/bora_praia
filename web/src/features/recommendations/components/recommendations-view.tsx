import { ArrowLeft, CalendarDays, ChevronDown, Clock3, SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/shared/empty-state";
import { SourceNote } from "@/components/shared/source-note";
import { buttonVariants } from "@/components/ui/button";
import { RecommendationCard } from "@/features/recommendations/components/recommendation-card";
import { RecommendationEditor } from "@/features/recommendations/components/recommendation-editor";
import { formatDate } from "@/lib/date";
import { isFavorable, objectiveLabels, periodLabels } from "@/lib/conditions";
import type { RecommendationQuery, Recommendations } from "@/types/api";

export function RecommendationsView({
  recommendations,
  query,
  today,
}: {
  recommendations: Recommendations;
  query: RecommendationQuery;
  today: string;
}) {
  const items = recommendations.recomendacoes;
  const primary = items[0];
  const hasFavorable = items.some((item) => isFavorable(item.situacao));

  return (
    <>
      <Link href="/" className="inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-semibold text-brand hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
        <ArrowLeft className="size-4" aria-hidden="true" /> Nova busca
      </Link>
      <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-secondary-text">Recomendações para {objectiveLabels[query.objetivo].toLocaleLowerCase("pt-BR")}</p>
          <h1 className="mt-2 max-w-3xl text-balance text-3xl font-extrabold leading-tight tracking-[-0.035em] text-brand sm:text-4xl">
            {hasFavorable ? "Encontramos opções para o seu dia" : "Nenhuma praia está realmente favorável"}
          </h1>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-secondary-text">
            <span className="flex items-center gap-2 capitalize"><CalendarDays className="size-4 text-brand" aria-hidden="true" />{formatDate(query.data)}</span>
            <span className="flex items-center gap-2"><Clock3 className="size-4 text-brand" aria-hidden="true" />{periodLabels[query.periodo]}</span>
          </div>
        </div>
      </div>

      <details className="group mt-5 rounded-2xl border border-border bg-white px-4">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-lg text-sm font-semibold text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
          <span className="flex items-center gap-2"><SlidersHorizontal className="size-4" aria-hidden="true" />Editar objetivo, data e período</span>
          <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden="true" />
        </summary>
        <RecommendationEditor today={today} query={query} />
      </details>

      {!hasFavorable && items.length ? (
        <div role="status" className="mt-6 rounded-2xl border border-warning/25 bg-warning-surface p-4 text-sm leading-6 text-warning">
          <p className="font-bold">Mostramos as opções menos desfavoráveis, sem tratá-las como ideais.</p>
          <p className="mt-1">Tente outro período ou dia e confira os alertas antes de decidir.</p>
        </div>
      ) : null}

      {primary ? (
        <div className="mt-8 grid items-start gap-6 lg:grid-cols-2">
          <section aria-labelledby="primary-recommendation">
            <h2 id="primary-recommendation" className="mb-3 text-lg font-bold text-brand">
              {isFavorable(primary.situacao) ? "Recomendação principal" : "Opção menos desfavorável"}
            </h2>
            <RecommendationCard recommendation={primary} query={query} featured />
          </section>
          {items.length > 1 ? (
            <section aria-labelledby="other-recommendations">
              <h2 id="other-recommendations" className="mb-3 text-lg font-bold text-brand">Outras alternativas</h2>
              <div className="space-y-5">
                {items.slice(1, 4).map((item) => (
                  <RecommendationCard key={item.praia.slug} recommendation={item} query={query} />
                ))}
              </div>
            </section>
          ) : null}
        </div>
      ) : (
        <div className="mt-8">
          <EmptyState
            title="Nenhuma recomendação disponível"
            description="Não há praias ativas com previsão para esta combinação. Tente outro período ou consulte uma praia específica."
            action={<Link href="/" className={buttonVariants()}>Buscar uma praia</Link>}
          />
        </div>
      )}

      <div className="mt-8"><SourceNote sources={recommendations.fontes} updatedAt={recommendations.geradoEm} /></div>
    </>
  );
}
