import { AlertTriangle, CheckCircle2, Info } from "lucide-react";
import { confidenceLabel, situationLabel, situationTone } from "@/lib/conditions";
import { cn } from "@/lib/utils";
import type { BeachEvaluation, Objective, Situation } from "@/types/api";

const toneStyles = {
  positive: "bg-positive-surface text-positive",
  warning: "bg-warning-surface text-warning",
  negative: "bg-negative-surface text-negative",
};

export function ConditionVerdict({
  evaluation,
  objective,
  size = "default",
}: {
  evaluation: Pick<BeachEvaluation, "situacao" | "confianca" | "nota">;
  objective: Objective;
  size?: "default" | "large";
}) {
  const tone = situationTone(evaluation.situacao);
  const Icon = tone === "positive" ? CheckCircle2 : tone === "warning" ? Info : AlertTriangle;
  return (
    <div className={cn("rounded-2xl", size === "large" ? toneStyles[tone] + " p-5 sm:p-6" : "")}>
      <div className="flex items-start gap-3">
        <span className={cn("flex shrink-0 items-center justify-center rounded-full", size === "large" ? "mt-0.5" : toneStyles[tone] + " size-10")}>
          <Icon className={size === "large" ? "size-7" : "size-5"} aria-hidden="true" />
        </span>
        <div>
          <p className={cn("font-extrabold tracking-tight", size === "large" ? "text-2xl leading-tight sm:text-3xl" : "text-lg leading-snug text-brand")}>
            {situationLabel(evaluation.situacao, objective)}
          </p>
          <p className={cn("mt-1 text-xs font-medium", size === "large" ? "opacity-90" : "text-secondary-text")}>
            {confidenceLabel(evaluation.confianca)} · Nota {evaluation.nota}/100
          </p>
        </div>
      </div>
    </div>
  );
}

export function situationBadge(situation: Situation): string {
  return toneStyles[situationTone(situation)];
}
