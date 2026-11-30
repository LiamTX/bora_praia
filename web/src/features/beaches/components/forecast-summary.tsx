import { ArrowRight, CloudRain, Sunrise, Waves, Wind } from "lucide-react";
import Link from "next/link";
import { formatDayLabel } from "@/lib/date";
import { metric } from "@/lib/conditions";
import type { ForecastDay, Objective } from "@/types/api";

function solarTime(value: string | null): string | null {
  return value?.slice(11, 16) ?? null;
}

export function ForecastSummary({
  forecasts,
  slug,
  objective,
  today,
}: {
  forecasts: { date: string; forecast: ForecastDay | null }[];
  slug: string;
  objective: Objective;
  today: string;
}) {
  return (
    <section aria-labelledby="forecast-title">
      <h2 id="forecast-title" className="text-xl font-bold tracking-tight text-brand">Próximos dias</h2>
      <div className="mt-3 divide-y divide-border rounded-2xl border border-border bg-white px-4">
        {forecasts.map(({ date, forecast }) => {
          const params = new URLSearchParams({ objetivo: objective, data: date, periodo: "dia" });
          const conditions = forecast?.periodos.dia;
          const sunrise = solarTime(forecast?.nascerSol ?? null);
          const sunset = solarTime(forecast?.porDoSol ?? null);
          return (
            <Link
              key={date}
              href={`/praias/${slug}?${params}`}
              className="group block rounded-lg py-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="font-bold capitalize text-brand">{formatDayLabel(date, today)}</p>
                <ArrowRight className="size-4 text-brand transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </div>
              {conditions ? (
                <>
                  <p className="mt-1 text-sm font-semibold text-secondary-text">Previsão para o dia inteiro</p>
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-secondary-text">
                    <span className="flex items-center gap-1"><Wind className="size-3.5" aria-hidden="true" />{metric(conditions.clima.velocidadeVentoMediaKmH, "km/h")}</span>
                    <span className="flex items-center gap-1"><Waves className="size-3.5" aria-hidden="true" />{metric(conditions.mar.alturaOndaMaximaM, "m", 1)}</span>
                    <span className="flex items-center gap-1"><CloudRain className="size-3.5" aria-hidden="true" />{metric(conditions.clima.probabilidadeChuvaMaximaPct, "%")}</span>
                  </div>
                  {sunrise || sunset ? (
                    <p className="mt-3 flex items-center gap-1.5 text-xs text-secondary-text">
                      <Sunrise className="size-3.5" aria-hidden="true" />
                      Sol{sunrise ? `, nasce ${sunrise}` : ""}{sunset ? ` e se põe ${sunset}` : ""}.
                    </p>
                  ) : null}
                </>
              ) : (
                <p role="status" className="mt-2 text-sm text-warning">Prévia indisponível. Abra o dia para tentar consultar novamente.</p>
              )}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
