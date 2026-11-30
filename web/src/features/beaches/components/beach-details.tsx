import { ArrowLeft, ArrowRight, Check, Info, MapPin, ShieldAlert, X } from "lucide-react";
import Link from "next/link";
import { AlertList } from "@/components/shared/alert-list";
import { ConditionMetrics } from "@/components/shared/condition-metrics";
import { ConditionVerdict } from "@/components/shared/condition-verdict";
import { SourceNote } from "@/components/shared/source-note";
import { buttonVariants } from "@/components/ui/button";
import { BeachDateNavigation, BeachObjectiveNavigation, BeachPeriodNavigation } from "@/features/beaches/components/beach-navigation";
import { ForecastSummary } from "@/features/beaches/components/forecast-summary";
import { confidenceLabel, objectiveLabels, situationLabel } from "@/lib/conditions";
import { cn } from "@/lib/utils";
import { OBJECTIVES, type BeachConditions, type BeachDetail, type ForecastDay, type Objective, type Period } from "@/types/api";

export function BeachDetails({
  beach,
  conditions,
  forecasts,
  objective,
  date,
  period,
  today,
}: {
  beach: BeachDetail;
  conditions: BeachConditions;
  forecasts: { date: string; forecast: ForecastDay | null }[];
  objective: Objective;
  date: string;
  period: Period;
  today: string;
}) {
  const evaluation = conditions.avaliacoes[objective];
  const recommendationPeriod = period === "agora" ? "manha" : period;
  const alternativesQuery = new URLSearchParams({ objetivo: objective, data: date, periodo: recommendationPeriod });

  return (
    <>
      <Link href="/" className="inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-semibold text-brand hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
        <ArrowLeft className="size-4" aria-hidden="true" /> Buscar outra praia
      </Link>
      <header className="mt-5">
        <p className="flex items-center gap-1.5 text-sm font-medium text-secondary-text">
          <MapPin className="size-4 text-brand" aria-hidden="true" />
          {[beach.municipio, beach.regiao].filter(Boolean).join(" · ")}
        </p>
        <h1 className="mt-2 text-balance text-4xl font-extrabold tracking-[-0.04em] text-brand sm:text-5xl">{beach.nome}</h1>
      </header>

      <div className="mt-6"><BeachDateNavigation slug={beach.slug} objective={objective} date={date} period={period} today={today} /></div>
      <div className="mt-5"><BeachObjectiveNavigation slug={beach.slug} objective={objective} date={date} period={period} /></div>

      <section aria-labelledby="verdict-title" className="mt-6">
        <h2 id="verdict-title" className="sr-only">Veredito para {objectiveLabels[objective]}</h2>
        <ConditionVerdict evaluation={evaluation} objective={objective} size="large" />
        <ul className="mt-5 space-y-2 text-sm leading-6 text-secondary-text">
          {evaluation.motivos.map((reason) => (
            <li key={reason} className="flex gap-2"><span className="font-bold text-brand" aria-hidden="true">·</span>{reason}</li>
          ))}
        </ul>
        <div className="mt-5"><AlertList alerts={evaluation.alertas} /></div>
      </section>

      <div className="mt-6"><BeachPeriodNavigation slug={beach.slug} objective={objective} date={date} period={period} /></div>

      <div className="mt-8 grid items-start gap-10 lg:grid-cols-[1.25fr_0.75fr]">
        <div className="space-y-10">
          <section aria-labelledby="metrics-title">
            <h2 id="metrics-title" className="mb-3 text-xl font-bold tracking-tight text-brand">Condições previstas</h2>
            <ConditionMetrics climate={conditions.clima} marine={conditions.mar} metricas={evaluation.metricas} detailed />
          </section>

          <section aria-labelledby="other-goals-title">
            <h2 id="other-goals-title" className="text-xl font-bold tracking-tight text-brand">Para outros planos</h2>
            <div className="mt-3 divide-y divide-border rounded-2xl border border-border bg-white px-4">
              {OBJECTIVES.filter((value) => value !== objective).map((value) => {
                const item = conditions.avaliacoes[value];
                const params = new URLSearchParams({ objetivo: value, data: date, periodo: period });
                return (
                  <Link
                    key={value}
                    href={`/praias/${beach.slug}?${params}`}
                    className="flex min-h-[72px] items-center justify-between gap-4 rounded-lg py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    <span>
                      <span className="block text-sm font-semibold text-brand">{situationLabel(item.situacao, value)}</span>
                      <span className="mt-1 block text-xs text-secondary-text">{confidenceLabel(item.confianca)} · Nota {item.nota}/100</span>
                    </span>
                    <ArrowRight className="size-4 shrink-0 text-brand" aria-hidden="true" />
                  </Link>
                );
              })}
            </div>
          </section>
        </div>

        <aside className="space-y-8">
          <section className="rounded-2xl bg-accent p-5" aria-labelledby="alternatives-title">
            <ShieldAlert className="size-6 text-brand" aria-hidden="true" />
            <h2 id="alternatives-title" className="mt-3 text-xl font-bold tracking-tight text-brand">Quer comparar outras praias?</h2>
            <p className="mt-2 text-sm leading-6 text-secondary-text">Veja o ranking para o mesmo objetivo, data e período, sem perder suas escolhas.</p>
            <Link href={`/recomendacoes?${alternativesQuery}`} className={cn(buttonVariants(), "mt-4 w-full")}>
              Ver praias alternativas <ArrowRight aria-hidden="true" />
            </Link>
          </section>
          <ForecastSummary forecasts={forecasts} slug={beach.slug} objective={objective} today={today} />
        </aside>
      </div>

      <section aria-labelledby="access-title" className="mt-10 border-t border-border pt-8">
        <h2 id="access-title" className="text-xl font-bold tracking-tight text-brand">Acesso e infraestrutura</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          <li className="flex items-start gap-3 rounded-xl bg-muted p-4 text-sm leading-6">
            {beach.caracteristicas.possuiTrechosProtegidos ? <Check className="mt-1 size-4 shrink-0 text-positive" aria-hidden="true" /> : <X className="mt-1 size-4 shrink-0 text-secondary-text" aria-hidden="true" />}
            <span><strong className="block text-brand">Trechos protegidos</strong>{beach.caracteristicas.possuiTrechosProtegidos ? "O cadastro indica enseada ou baía." : "Não identificados no cadastro."}</span>
          </li>
          <li className="flex items-start gap-3 rounded-xl bg-muted p-4 text-sm leading-6">
            <Info className="mt-1 size-4 shrink-0 text-brand" aria-hidden="true" />
            <span><strong className="block text-brand">Indicação cadastral</strong>{[
              beach.caracteristicas.indicadaParaBanho ? "banho" : null,
              beach.caracteristicas.indicadaParaSurf ? "surf" : null,
            ].filter(Boolean).join(" e ") || "Não informada"}.</span>
          </li>
        </ul>
        {beach.caracteristicas.observacoes.map((observation) => (
          <p key={observation} className="mt-4 text-sm leading-6 text-secondary-text">{observation}</p>
        ))}
        <p className="mt-4 rounded-xl border border-border p-4 text-sm leading-6 text-secondary-text">
          A integração atual não fornece detalhes de estacionamento, acessibilidade, banheiros ou serviços. Confirme essas informações localmente.
        </p>
      </section>

      <div className="mt-8">
        <SourceNote
          sources={conditions.fontes}
          updatedAt={conditions.atualizadoEm}
          status={conditions.status}
          generatedAt={conditions.geradoEm}
          expiresAt={conditions.expiraEm}
        />
      </div>
    </>
  );
}
