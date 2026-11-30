import { LoadingState } from "@/components/shared/loading-state";

export default function RecommendationsLoading() {
  return (
    <main id="conteudo" className="content-container flex-1 py-6 sm:py-10">
      <LoadingState label="Comparando as condições das praias" />
    </main>
  );
}
