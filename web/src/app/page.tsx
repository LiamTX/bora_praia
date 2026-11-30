import { connection } from "next/server";
import { Suspense } from "react";
import { HomeExperience } from "@/features/beaches/components/home-experience";
import { listBeaches } from "@/features/beaches/services/beaches.service";
import { ApiError } from "@/lib/api";
import { localDate } from "@/lib/date";
import type { Beach } from "@/types/api";

async function HomeContent({ searchParams }: { searchParams: PageProps<"/">["searchParams"] }) {
  const params = await searchParams;
  await connection();
  const today = localDate();
  let beaches: Beach[] = [];
  let error: string | undefined;
  try {
    beaches = await listBeaches();
  } catch (cause) {
    error = cause instanceof ApiError ? cause.message : "Tente novamente em alguns instantes.";
  }

  return (
    <HomeExperience
      beaches={beaches}
      today={today}
      initialMode={params.modo === "recomendacao" ? "recommendation" : "search"}
      error={error}
    />
  );
}

function HomeFallback() {
  return (
    <div role="status" className="mt-8" aria-label="Carregando catálogo de praias">
      <div className="h-[76px] animate-pulse rounded-[28px] bg-muted motion-reduce:animate-none sm:h-[68px] sm:rounded-full" />
    </div>
  );
}

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <main id="conteudo" className="content-container flex-1 py-8 sm:py-12">
      <section className="mx-auto max-w-4xl text-center" aria-labelledby="home-title">
        <h1 id="home-title" className="text-balance text-[2.5rem] font-extrabold leading-[1.08] tracking-[-0.045em] text-brand sm:text-6xl">
          Qual praia combina com o seu dia?
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-pretty text-base leading-7 text-secondary-text sm:text-lg">
          Escolha pelo que importa: mar, vento, chuva e o seu plano.
        </p>
        <Suspense fallback={<HomeFallback />}>
          <HomeContent searchParams={searchParams} />
        </Suspense>
      </section>
    </main>
  );
}
