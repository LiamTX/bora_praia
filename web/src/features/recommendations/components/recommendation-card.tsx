import { ArrowRight, MapPin } from "lucide-react";
import Link from "next/link";
import { AlertList } from "@/components/shared/alert-list";
import { ConditionMetrics } from "@/components/shared/condition-metrics";
import { ConditionVerdict } from "@/components/shared/condition-verdict";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { BeachRecommendation, RecommendationQuery } from "@/types/api";

export function RecommendationCard({
  recommendation,
  query,
  featured = false,
}: {
  recommendation: BeachRecommendation;
  query: RecommendationQuery;
  featured?: boolean;
}) {
  const params = new URLSearchParams({
    objetivo: query.objetivo,
    data: query.data,
    periodo: query.periodo,
  });
  return (
    <article className={cn("rounded-2xl border border-border bg-white p-5", featured && "border-brand/35 sm:p-6")}>
      <div className="mb-5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-secondary-text">
          <span className="flex size-7 items-center justify-center rounded-full bg-muted text-brand">{recommendation.posicao}º</span>
          <span>{featured ? "Melhor posição no ranking" : "Alternativa"}</span>
        </div>
        <Link
          href={`/praias/${recommendation.praia.slug}?${params}`}
          className="rounded-md text-right text-sm font-semibold text-brand underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {recommendation.praia.nome}
        </Link>
      </div>
      <p className="mb-4 flex items-center gap-1.5 text-sm text-secondary-text">
        <MapPin className="size-4 shrink-0" aria-hidden="true" />
        {[recommendation.praia.municipio, recommendation.praia.regiao].filter(Boolean).join(" · ")}
      </p>
      <ConditionVerdict evaluation={recommendation} objective={query.objetivo} size={featured ? "large" : "default"} />
      <ul className="my-5 space-y-1.5 text-sm leading-6 text-secondary-text">
        {recommendation.motivos.slice(0, featured ? 3 : 2).map((reason) => (
          <li key={reason} className="flex gap-2"><span aria-hidden="true">·</span>{reason}</li>
        ))}
      </ul>
      <ConditionMetrics climate={recommendation.clima} marine={recommendation.mar} metricas={recommendation.metricas} />
      <div className="mt-4"><AlertList alerts={recommendation.alertas} /></div>
      <Link
        href={`/praias/${recommendation.praia.slug}?${params}`}
        className={cn(buttonVariants({ variant: featured ? "default" : "outline" }), "mt-5 w-full")}
      >
        Ver detalhes <ArrowRight aria-hidden="true" />
      </Link>
    </article>
  );
}
