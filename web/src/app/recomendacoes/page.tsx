import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { LoadingState } from "@/components/shared/loading-state";
import { RecommendationsView } from "@/features/recommendations/components/recommendations-view";
import { getRecommendations } from "@/features/recommendations/services/recommendations.service";
import { localDate, sanitizeDate } from "@/lib/date";
import { OBJECTIVES, PERIODS, type Objective, type Period, type RecommendationQuery } from "@/types/api";

export const metadata: Metadata = {
  title: "Recomendações de praias",
  description: "Compare as praias mais adequadas para o seu objetivo, data e período.",
};

type RouteSearchParams = Promise<Record<string, string | string[] | undefined>>;

function param(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

async function RecommendationsContent({ searchParams }: { searchParams: RouteSearchParams }) {
  const params = await searchParams;
  await connection();
  const today = localDate();
  const objectiveParam = param(params.objetivo);
  const periodParam = param(params.periodo);
  const query: RecommendationQuery = {
    objetivo: OBJECTIVES.includes(objectiveParam as Objective) ? objectiveParam as Objective : "relaxar",
    data: sanitizeDate(param(params.data), today),
    periodo: PERIODS.includes(periodParam as Period) && periodParam !== "agora" ? periodParam as Period : "manha",
  };
  const recommendations = await getRecommendations(query);
  return <RecommendationsView recommendations={recommendations} query={query} today={today} />;
}

export default function RecommendationsPage({ searchParams }: { searchParams: RouteSearchParams }) {
  return (
    <main id="conteudo" className="content-container flex-1 py-6 sm:py-10">
      <Suspense fallback={<LoadingState label="Comparando as condições das praias" />}>
        <RecommendationsContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
