import { AlertTriangle, Info } from "lucide-react";
import type { BeachAlert } from "@/types/api";

export function AlertList({ alerts }: { alerts: BeachAlert[] }) {
  if (!alerts.length) return null;
  return (
    <ul aria-label="Alertas para esta previsão" className="space-y-2">
      {alerts.map((alert) => (
        <li
          key={`${alert.codigo}-${alert.mensagem}`}
          className="flex items-start gap-2 rounded-xl border border-warning/20 bg-warning-surface px-3 py-2.5 text-xs leading-5 text-warning"
        >
          {alert.severidade === "informativa" ? (
            <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          ) : (
            <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          )}
          <span>{alert.mensagem}</span>
        </li>
      ))}
    </ul>
  );
}
