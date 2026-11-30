"use client";

import { ErrorState } from "@/components/shared/error-state";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="conteudo" className="content-container py-10 sm:py-16">
      <ErrorState onRetry={reset} />
    </main>
  );
}
