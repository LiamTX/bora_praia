"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { recommendationPath } from "@/features/recommendations/components/recommendation-form";
import { addDays } from "@/lib/date";
import { objectiveLabels } from "@/lib/conditions";
import type { Objective, Period, RecommendationQuery } from "@/types/api";

export function RecommendationEditor({ today, query }: { today: string; query: RecommendationQuery }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [objective, setObjective] = useState<Objective>(query.objetivo);
  const [date, setDate] = useState(query.data);
  const [period, setPeriod] = useState<Exclude<Period, "agora">>(
    query.periodo === "agora" ? "manha" : query.periodo,
  );

  function submit(event: FormEvent) {
    event.preventDefault();
    startTransition(() => {
      router.push(recommendationPath({ objetivo: objective, data: date, periodo: period }));
    });
  }

  return (
    <form onSubmit={submit} className="mt-4 rounded-2xl border border-border bg-muted p-4">
      <div className="grid gap-4 md:grid-cols-[1.4fr_1fr_1fr_auto] md:items-end">
        <label className="text-sm font-semibold text-brand">
          Objetivo
          <select
            value={objective}
            onChange={(event) => setObjective(event.target.value as Objective)}
            className="mt-2 min-h-11 w-full rounded-xl border border-border bg-white px-3 text-sm font-medium outline-none focus:border-ring focus:ring-3 focus:ring-ring/15"
          >
            {Object.entries(objectiveLabels).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
        <label className="text-sm font-semibold text-brand">
          Data
          <input
            type="date"
            required
            min={today}
            max={addDays(today, 6)}
            value={date}
            onChange={(event) => setDate(event.target.value)}
            className="mt-2 min-h-11 w-full rounded-xl border border-border bg-white px-3 text-sm font-medium outline-none focus:border-ring focus:ring-3 focus:ring-ring/15"
          />
        </label>
        <label className="text-sm font-semibold text-brand">
          Período
          <select
            value={period}
            onChange={(event) => setPeriod(event.target.value as Exclude<Period, "agora">)}
            className="mt-2 min-h-11 w-full rounded-xl border border-border bg-white px-3 text-sm font-medium outline-none focus:border-ring focus:ring-3 focus:ring-ring/15"
          >
            <option value="manha">Manhã</option>
            <option value="tarde">Tarde</option>
            <option value="dia">Dia inteiro</option>
          </select>
        </label>
        <Button type="submit" loading={isPending} className="w-full md:w-auto">
          {isPending ? "Atualizando..." : "Atualizar"}
        </Button>
      </div>
    </form>
  );
}
