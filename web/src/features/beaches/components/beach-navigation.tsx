import Link from "next/link";
import { addDays, formatDate, formatDayLabel } from "@/lib/date";
import { objectiveLabels, periodLabels } from "@/lib/conditions";
import { cn } from "@/lib/utils";
import { OBJECTIVES, type Objective, type Period } from "@/types/api";

function beachPath(slug: string, objetivo: Objective, data: string, periodo: Period): string {
  const params = new URLSearchParams({ objetivo, data, periodo });
  return `/praias/${slug}?${params}`;
}

export function BeachDateNavigation({
  slug,
  objective,
  date,
  period,
  today,
}: {
  slug: string;
  objective: Objective;
  date: string;
  period: Period;
  today: string;
}) {
  const days = Array.from({ length: 7 }, (_, index) => addDays(today, index));
  return (
    <nav aria-label="Escolha a data da previsão" className="no-scrollbar -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <div className="flex min-w-max gap-2 border-b border-border pb-3">
        <Link
          href={beachPath(slug, objective, today, "agora")}
          aria-current={period === "agora" && date === today ? "page" : undefined}
          className={cn(
            "flex min-h-11 items-center rounded-full border px-4 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
            period === "agora" && date === today ? "border-brand bg-brand text-white" : "border-border bg-white text-secondary-text hover:bg-muted",
          )}
        >
          Agora
        </Link>
        {days.map((day) => {
          const active = day === date && !(period === "agora" && day === today);
          return (
            <Link
              key={day}
              href={beachPath(slug, objective, day, "dia")}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-h-11 min-w-[76px] flex-col items-center justify-center rounded-xl border px-3 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                active ? "border-brand bg-brand text-white" : "border-border bg-white text-secondary-text hover:bg-muted",
              )}
            >
              <span className="font-semibold">
                {day <= addDays(today, 1) ? formatDayLabel(day, today) : formatDate(day, "short").split(",")[0]}
              </span>
              <span className={cn("mt-0.5 text-[11px] capitalize", active ? "text-white/80" : "text-secondary-text")}>
                {`${day.slice(8, 10)}/${day.slice(5, 7)}`}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export function BeachPeriodNavigation({
  slug,
  objective,
  date,
  period,
}: {
  slug: string;
  objective: Objective;
  date: string;
  period: Period;
}) {
  if (period === "agora") return null;
  return (
    <div role="group" aria-label="Período da previsão" className="grid grid-cols-3 gap-2 rounded-xl bg-muted p-1.5">
      {(["manha", "tarde", "dia"] as const).map((value) => (
        <Link
          key={value}
          href={beachPath(slug, objective, date, value)}
          aria-current={period === value ? "page" : undefined}
          className={cn(
            "flex min-h-11 items-center justify-center rounded-lg px-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
            period === value ? "bg-white text-brand shadow-[0_1px_2px_rgba(0,43,18,0.08)]" : "text-secondary-text hover:bg-white/60",
          )}
        >
          {periodLabels[value]}
        </Link>
      ))}
    </div>
  );
}

export function BeachObjectiveNavigation({
  slug,
  objective,
  date,
  period,
}: {
  slug: string;
  objective: Objective;
  date: string;
  period: Period;
}) {
  return (
    <div className="no-scrollbar -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0" role="group" aria-label="Objetivo da avaliação">
      <div className="flex min-w-max gap-2">
        {OBJECTIVES.map((value) => (
          <Link
            key={`visible-${value}`}
            href={beachPath(slug, value, date, period)}
            aria-current={objective === value ? "page" : undefined}
            className={cn(
              "flex min-h-11 items-center rounded-full border px-4 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
              objective === value ? "border-brand bg-accent text-brand" : "border-border bg-white text-secondary-text hover:bg-muted",
            )}
          >
            {objectiveLabels[value]}
          </Link>
        ))}
      </div>
    </div>
  );
}
