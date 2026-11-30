"use client";

import { ErrorState } from "@/components/shared/error-state";

export default function RecommendationsError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main id="conteudo" className="content-container flex-1 py-8 sm:py-12">
      <ErrorState
        title="Não foi possível comparar as praias"
        description="O serviço de recomendações está temporariamente indisponível. Suas escolhas continuam no endereço desta página."
        onRetry={reset}
      />
    </main>
  );
}
