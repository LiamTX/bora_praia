import { Clock3, Database } from "lucide-react";
import { formatUpdatedAt } from "@/lib/date";
import type { DataSource, ForecastStatus } from "@/types/api";

const statusMessages: Record<Exclude<ForecastStatus, "fresh">, string> = {
  stale: "Esta previsão está desatualizada. Consulte os dados novamente antes de sair.",
  partial: "A previsão contém dados parciais. Algumas métricas podem estar indisponíveis.",
  failed: "A última atualização falhou. Os números exibidos podem estar desatualizados.",
};

export function SourceNote({
  sources,
  updatedAt,
  status = "fresh",
  generatedAt,
  expiresAt,
}: {
  sources: DataSource[];
  updatedAt: string | null;
  status?: ForecastStatus;
  generatedAt?: string | null;
  expiresAt?: string | null;
}) {
  const names = sources.map((source) =>
    source.nome === "open-meteo-marine" ? "Open-Meteo Marine" : "Open-Meteo Forecast",
  );
  const expired = expiresAt !== null && expiresAt !== undefined && new Date(expiresAt) < new Date();
  const statusMessage = status === "fresh"
    ? expired ? "A validade desta previsão expirou. Consulte os dados novamente antes de sair." : null
    : statusMessages[status];

  return (
    <div className="rounded-2xl border border-border bg-white p-4 text-sm leading-6 text-secondary-text">
      <p className="flex items-start gap-2">
        <Clock3 className="mt-1 size-4 shrink-0 text-brand" aria-hidden="true" />
        <span>{updatedAt ? `Atualizado em ${formatUpdatedAt(updatedAt)} (horário de Brasília).` : "Horário de atualização não informado."}</span>
      </p>
      {generatedAt ? <p className="mt-1 text-xs">Snapshot gerado em {formatUpdatedAt(generatedAt)}.</p> : null}
      {expiresAt ? <p className="mt-1 text-xs">Validade informada pela API: {formatUpdatedAt(expiresAt)}.</p> : null}
      {statusMessage ? <p role="status" className="mt-2 font-semibold text-warning">{statusMessage}</p> : null}
      <p className="mt-2 flex items-start gap-2">
        <Database className="mt-1 size-4 shrink-0 text-brand" aria-hidden="true" />
        <span>Fontes: {names.length ? names.join(" e ") : "não informadas"}.</span>
      </p>
      <p className="mt-3 border-t border-border pt-3 text-xs">
        A previsão agrega dados do ponto e período informados, pode não representar toda a extensão da praia e não substitui avaliação local, avisos de autoridades ou boletins de balneabilidade.
      </p>
    </div>
  );
}
