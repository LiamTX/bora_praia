import { LoadingState } from "@/components/shared/loading-state";

export default function BeachLoading() {
  return (
    <main id="conteudo" className="content-container flex-1 py-6 sm:py-10">
      <LoadingState label="Consultando a previsão da praia" />
    </main>
  );
}
