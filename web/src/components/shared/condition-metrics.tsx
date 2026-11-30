import { CloudRain, Gauge, Thermometer, Waves, Wind } from "lucide-react";
import { metric } from "@/lib/conditions";
import { cn } from "@/lib/utils";
import type { ClimatePeriod, MarinePeriod, MetricInterpretation, MetricInterpretations } from "@/types/api";

function MetricScale({ label, interpretation }: { label: string; interpretation: MetricInterpretation }) {
  return (
    <div className="mt-3" role="group" aria-label={`Escala de ${label.toLocaleLowerCase("pt-BR")}`}>
      <div className="flex items-center gap-1" aria-hidden="true">
        {interpretation.escala.map((item, index) => {
          const current = index === interpretation.indiceAtual;
          return (
            <span
              key={item}
              className={cn(
                "flex flex-1 items-center justify-center rounded-full",
                current ? "h-5 bg-brand text-[10px] leading-none text-white" : "h-2 bg-border",
              )}
            >
              {current ? "●" : null}
            </span>
          );
        })}
      </div>
      <div className="mt-1 flex gap-1 text-[10px] leading-3 text-secondary-text" aria-hidden="true">
        {interpretation.escala.map((item, index) => (
          <span key={item} className={cn("flex-1 text-center first:text-left last:text-right", index === interpretation.indiceAtual && "font-bold text-brand")}>
            {item}
          </span>
        ))}
      </div>
      <ol className="sr-only">
        {interpretation.escala.map((item, index) => (
          <li key={item} aria-current={index === interpretation.indiceAtual ? "step" : undefined}>
            {item}{index === interpretation.indiceAtual ? ", nível atual" : ""}
          </li>
        ))}
      </ol>
    </div>
  );
}

export function ConditionMetrics({
  climate,
  marine,
  metricas,
  detailed = false,
}: {
  climate: ClimatePeriod;
  marine: MarinePeriod;
  metricas?: MetricInterpretations;
  detailed?: boolean;
}) {
  const primaryItems = [
    {
      label: "Vento",
      value: metric(climate.velocidadeVentoMediaKmH, "km/h"),
      icon: Wind,
      interpretation: metricas?.vento,
    },
    {
      label: "Ondas",
      value: metric(marine.alturaOndaMaximaM, "m", 1),
      icon: Waves,
      interpretation: metricas?.ondas,
    },
    {
      label: "Chuva",
      value: metric(climate.probabilidadeChuvaMaximaPct, "%"),
      icon: CloudRain,
      interpretation: metricas?.chuva,
    },
  ];
  const secondaryItems = [
    { label: "Rajadas", value: metric(climate.velocidadeRajadaMaximaKmH, "km/h"), icon: Gauge },
    { label: "Temperatura", value: metric(climate.temperaturaMediaC, "°C"), icon: Thermometer },
  ];

  return (
    <>
      <dl className="grid gap-3 sm:grid-cols-3">
        {primaryItems.map(({ label, value, icon: Icon, interpretation }) => (
          <div key={label} className="min-w-0 rounded-xl bg-muted p-4">
            <dt className="flex items-center gap-1.5 text-xs font-medium text-secondary-text">
              <Icon className="size-4 shrink-0 text-brand" aria-hidden="true" /> {label}
            </dt>
            <dd className="mt-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className={cn("break-words font-bold text-brand", value === "Indisponível" ? "text-xs leading-5" : "text-xl")}>
                  {value}
                </span>
                {interpretation ? (
                  <span className="rounded-full border border-brand/20 bg-white px-2 py-0.5 text-xs font-bold text-brand">
                    {interpretation.rotulo}
                  </span>
                ) : null}
              </div>
              {interpretation ? (
                <>
                  <MetricScale label={label} interpretation={interpretation} />
                  <p className="mt-3 text-xs leading-5 text-secondary-text">{interpretation.impacto}</p>
                </>
              ) : null}
            </dd>
          </div>
        ))}
      </dl>
      {detailed ? (
        <dl className="mt-3 grid grid-cols-2 gap-3">
          {secondaryItems.map(({ label, value, icon: Icon }) => (
            <div key={label} className="min-w-0 rounded-xl bg-muted p-3">
              <dt className="flex items-center gap-1.5 text-xs font-medium text-secondary-text">
                <Icon className="size-4 shrink-0 text-brand" aria-hidden="true" /> {label}
              </dt>
              <dd className={cn("mt-2 break-words font-bold text-brand", value === "Indisponível" ? "text-xs leading-5" : "text-lg")}>
                {value}
              </dd>
            </div>
          ))}
        </dl>
      ) : null}
    </>
  );
}
