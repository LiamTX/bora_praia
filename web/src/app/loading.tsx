import { LoadingState } from "@/components/shared/loading-state";

export default function Loading() {
  return (
    <main id="conteudo" className="content-container flex-1 py-8 sm:py-12">
      <LoadingState label="Carregando o Praia Certa" />
    </main>
  );
}
