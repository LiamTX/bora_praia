import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { LoadingState } from "@/components/shared/loading-state";
import { BeachDetails } from "@/features/beaches/components/beach-details";
import { getBeach, getBeachConditions, getBeachForecast } from "@/features/beaches/services/beaches.service";
import { ApiError } from "@/lib/api";
import { addDays, localDate, sanitizeDate } from "@/lib/date";
import { OBJECTIVES, PERIODS, type Objective, type Period } from "@/types/api";

export const metadata: Metadata = {
  title: "Condições da praia",
  description: "Veredito, condições do tempo e do mar, próximos dias e praias alternativas.",
};

type RouteSearchParams = Promise<Record<string, string | string[] | undefined>>;
type RouteParams = Promise<{ slug: string }>;

function param(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

async function BeachContent({
  params,
  searchParams,
}: {
  params: RouteParams;
  searchParams: RouteSearchParams;
}) {
  const [{ slug }, queryParams] = await Promise.all([params, searchParams]);
  await connection();
  const today = localDate();
  const objectiveParam = param(queryParams.objetivo);
  const periodParam = param(queryParams.periodo);
  const objective = OBJECTIVES.includes(objectiveParam as Objective) ? objectiveParam as Objective : "relaxar";
  const date = sanitizeDate(param(queryParams.data), today);
  const period = PERIODS.includes(periodParam as Period) ? periodParam as Period : date === today ? "agora" : "dia";

  let beach;
  try {
    beach = await getBeach(slug);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }

  const forecastDates = [1, 2, 3].map((amount) => addDays(today, amount));
  const [conditions, forecast] = await Promise.all([
    getBeachConditions(slug, date, period),
    getBeachForecast(slug, { dias: 4 }).catch(() => null),
  ]);
  const forecasts = forecastDates.map((forecastDate) => ({
    date: forecastDate,
    forecast: forecast?.dias?.find((day) => day.data === forecastDate) ?? null,
  }));

  return (
    <BeachDetails
      beach={beach}
      conditions={conditions}
      forecasts={forecasts}
      objective={objective}
      date={date}
      period={period}
      today={today}
    />
  );
}

export default function BeachPage({ params, searchParams }: { params: RouteParams; searchParams: RouteSearchParams }) {
  return (
    <main id="conteudo" className="content-container flex-1 py-6 sm:py-10">
      <Suspense fallback={<LoadingState label="Consultando a previsão da praia" />}>
        <BeachContent params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
