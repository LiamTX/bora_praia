"use client";

import { ErrorState } from "@/components/shared/error-state";

export default function BeachError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main id="conteudo" className="content-container flex-1 py-8 sm:py-12">
      <ErrorState
        title="Não foi possível consultar esta praia"
        description="A previsão pode estar indisponível para este local ou período. Tente novamente; ausência de dados não significa condição favorável."
        onRetry={reset}
      />
    </main>
  );
}
