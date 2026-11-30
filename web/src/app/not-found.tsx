import Link from "next/link";
import { EmptyState } from "@/components/shared/empty-state";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main id="conteudo" className="content-container py-10 sm:py-16">
      <EmptyState
        title="Praia não encontrada"
        description="O endereço pode ter mudado ou este local ainda não está disponível para consulta."
        action={<Link href="/" className={buttonVariants()}>Buscar outra praia</Link>}
      />
    </main>
  );
}
