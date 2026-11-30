"use client";

import { ArrowLeft, ArrowRight, Bath, Baby, Pencil, Sparkles, Waves } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { addDays, formatDate, weekendDate } from "@/lib/date";
import { objectiveLabels, periodLabels } from "@/lib/conditions";
import { cn } from "@/lib/utils";
import type { Objective, Period, RecommendationQuery } from "@/types/api";

const objectives: { value: Objective; description: string; icon: typeof Waves }[] = [
  { value: "relaxar", description: "Descansar e aproveitar a orla", icon: Sparkles },
  { value: "banho", description: "Entrar no mar com mais conforto", icon: Bath },
  { value: "surf", description: "Encontrar ondas para surfar", icon: Waves },
  { value: "criancas", description: "Escolher um trecho para a família", icon: Baby },
];

export function recommendationPath(query: RecommendationQuery): string {
  const params = new URLSearchParams({
    objetivo: query.objetivo,
    data: query.data,
    periodo: query.periodo,
  });
  return `/recomendacoes?${params}`;
}

export function RecommendationForm({
  today,
  initialQuery,
}: {
  today: string;
  initialQuery?: RecommendationQuery;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [step, setStep] = useState(0);
  const [objective, setObjective] = useState<Objective>(initialQuery?.objetivo ?? "relaxar");
  const [date, setDate] = useState(initialQuery?.data ?? today);
  const [period, setPeriod] = useState<Exclude<Period, "agora">>(
    initialQuery?.periodo === "agora" ? "manha" : initialQuery?.periodo ?? "manha",
  );
  const weekend = weekendDate(today);

  const query: RecommendationQuery = { objetivo: objective, data: date, periodo: period };

  return (
    <div className="rounded-2xl border border-border bg-white p-4 text-left sm:p-6">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm font-semibold text-secondary-text">
          {step < 3 ? `Etapa ${step + 1} de 3` : "Tudo pronto"}
        </p>
        <div className="flex gap-1.5" aria-hidden="true">
          {[0, 1, 2].map((item) => (
            <span
              key={item}
              className={cn("h-1.5 w-7 rounded-full", item <= step ? "bg-brand" : "bg-border")}
            />
          ))}
        </div>
      </div>

      <div className="mt-6" aria-live="polite">
        {step === 0 ? (
          <fieldset>
            <legend className="text-xl font-bold tracking-tight text-brand">O que você quer fazer?</legend>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {objectives.map(({ value, description, icon: Icon }) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={objective === value}
                  onClick={() => setObjective(value)}
                  className={cn(
                    "flex min-h-[76px] items-center gap-3 rounded-xl border p-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                    objective === value ? "border-brand bg-accent" : "border-border bg-white hover:bg-muted",
                  )}
                >
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-muted text-brand">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block font-semibold text-brand">{objectiveLabels[value]}</span>
                    <span className="mt-0.5 block text-xs leading-5 text-secondary-text">{description}</span>
                  </span>
                </button>
              ))}
            </div>
          </fieldset>
        ) : null}

        {step === 1 ? (
          <fieldset>
            <legend className="text-xl font-bold tracking-tight text-brand">Quando você pretende ir?</legend>
            <div className="mt-4 grid gap-2 sm:grid-cols-3">
              {[
                { value: today, label: "Hoje", detail: formatDate(today, "short") },
                { value: addDays(today, 1), label: "Amanhã", detail: formatDate(addDays(today, 1), "short") },
                { value: weekend, label: "Fim de semana", detail: formatDate(weekend, "short") },
              ].map((option) => (
                <button
                  key={`${option.label}-${option.value}`}
                  type="button"
                  aria-pressed={date === option.value}
                  onClick={() => setDate(option.value)}
                  className={cn(
                    "min-h-[76px] rounded-xl border px-3 py-3 text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                    date === option.value ? "border-brand bg-accent" : "border-border hover:bg-muted",
                  )}
                >
                  <span className="block font-semibold text-brand">{option.label}</span>
                  <span className="mt-1 block text-xs capitalize text-secondary-text">{option.detail}</span>
                </button>
              ))}
            </div>
          </fieldset>
        ) : null}

        {step === 2 ? (
          <fieldset>
            <legend className="text-xl font-bold tracking-tight text-brand">Em qual período?</legend>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {(["manha", "tarde", "dia"] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={period === value}
                  onClick={() => setPeriod(value)}
                  className={cn(
                    "min-h-14 rounded-xl border px-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                    period === value ? "border-brand bg-accent text-brand" : "border-border text-secondary-text hover:bg-muted",
                  )}
                >
                  {periodLabels[value]}
                </button>
              ))}
            </div>
          </fieldset>
        ) : null}

        {step === 3 ? (
          <div>
            <h3 className="text-xl font-bold tracking-tight text-brand">Revise suas escolhas</h3>
            <dl className="mt-4 divide-y divide-border rounded-xl bg-muted px-4">
              {[
                { label: "Objetivo", value: objectiveLabels[objective], step: 0 },
                { label: "Data", value: formatDate(date), step: 1 },
                { label: "Período", value: periodLabels[period], step: 2 },
              ].map((item) => (
                <div key={item.label} className="flex min-h-16 items-center justify-between gap-3 py-3">
                  <div>
                    <dt className="text-xs text-secondary-text">{item.label}</dt>
                    <dd className="mt-0.5 text-sm font-semibold capitalize text-brand">{item.value}</dd>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep(item.step)}
                    className="flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-lg px-2 text-sm font-semibold text-brand hover:bg-white focus-visible:outline-2 focus-visible:outline-ring"
                    aria-label={`Editar ${item.label.toLocaleLowerCase("pt-BR")}`}
                  >
                    <Pencil className="size-4" aria-hidden="true" />
                    <span className="hidden sm:inline">Editar</span>
                  </button>
                </div>
              ))}
            </dl>
          </div>
        ) : null}
      </div>

      <div className="mt-6 flex items-center justify-between gap-3">
        {step > 0 ? (
          <Button type="button" variant="ghost" onClick={() => setStep((current) => current - 1)}>
            <ArrowLeft aria-hidden="true" /> Voltar
          </Button>
        ) : (
          <span />
        )}
        {step < 3 ? (
          <Button type="button" onClick={() => setStep((current) => current + 1)}>
            Continuar <ArrowRight aria-hidden="true" />
          </Button>
        ) : (
          <Button
            type="button"
            size="lg"
            loading={isPending}
            onClick={() => startTransition(() => router.push(recommendationPath(query)))}
          >
            {isPending ? "Comparando..." : "Ver recomendações"} {!isPending ? <ArrowRight aria-hidden="true" /> : null}
          </Button>
        )}
      </div>
    </div>
  );
}
