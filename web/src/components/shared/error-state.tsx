"use client";

import { AlertCircle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ErrorState({
  title = "Não foi possível carregar as condições",
  description = "A previsão pode estar temporariamente indisponível. Tente novamente.",
  onRetry,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
}) {
  return (
    <div role="alert" className="rounded-2xl border border-negative/25 bg-negative-surface px-5 py-6">
      <AlertCircle className="size-6 text-negative" aria-hidden="true" />
      <h2 className="mt-3 text-lg font-bold text-negative">{title}</h2>
      <p className="mt-2 max-w-xl text-sm leading-6 text-negative">{description}</p>
      {onRetry ? (
        <Button type="button" variant="outline" className="mt-5 bg-white" onClick={onRetry}>
          <RotateCcw aria-hidden="true" />
          Tentar novamente
        </Button>
      ) : null}
    </div>
  );
}
