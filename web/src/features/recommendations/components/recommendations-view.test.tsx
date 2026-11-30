import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { RecommendationsView } from "@/features/recommendations/components/recommendations-view";
import { recommendationFixture } from "@/test/fixtures";
import type { RecommendationQuery, Recommendations } from "@/types/api";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));

const query: RecommendationQuery = { objetivo: "banho", data: "2026-11-24", periodo: "manha" };

function result(situacao: Recommendations["recomendacoes"][number]["situacao"]): Recommendations {
  return {
    ...query,
    geradoEm: "2026-11-24T12:00:00.000Z",
    recomendacoes: [{ ...recommendationFixture, situacao }],
    fontes: [],
  };
}

describe("RecommendationsView", () => {
  it("destaca a primeira opção quando há condição favorável", () => {
    render(<RecommendationsView recommendations={result("favoravel")} query={query} today="2026-11-24" />);
    expect(screen.getByRole("heading", { name: "Recomendação principal" })).toBeInTheDocument();
    expect(screen.getByText("Favorável para banho")).toBeInTheDocument();
  });

  it("não apresenta uma praia desfavorável como ideal", () => {
    render(<RecommendationsView recommendations={result("desfavoravel")} query={query} today="2026-11-24" />);
    expect(screen.getByRole("heading", { name: "Nenhuma praia está realmente favorável" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Opção menos desfavorável" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Recomendação principal" })).not.toBeInTheDocument();
    expect(screen.getByText(/Tente outro período ou dia/)).toBeInTheDocument();
  });

  it("apresenta classificação, escala e impacto no card de recomendação", () => {
    const recommendations = result("favoravel");
    recommendations.recomendacoes[0].metricas = {
      vento: {
        nivel: "leve",
        rotulo: "Leve",
        escala: ["Leve", "Moderado", "Forte", "Muito forte"],
        indiceAtual: 0,
        impacto: "Para tomar banho: pouco incômodo esperado com o vento.",
      },
      ondas: null,
      chuva: null,
    };
    render(<RecommendationsView recommendations={recommendations} query={query} today="2026-11-24" />);

    expect(screen.getByText("12 km/h")).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Escala de vento" })).toBeInTheDocument();
    expect(screen.getByText("Para tomar banho: pouco incômodo esperado com o vento.")).toBeInTheDocument();
  });

  it("apresenta métricas ausentes como indisponíveis", () => {
    const recommendations = result("moderada");
    recommendations.recomendacoes[0].clima.velocidadeVentoMediaKmH = null;
    render(<RecommendationsView recommendations={recommendations} query={query} today="2026-11-24" />);
    expect(screen.getByText("Indisponível")).toBeInTheDocument();
  });

  it("oferece uma ação real quando o ranking vem vazio", () => {
    render(<RecommendationsView recommendations={{ ...result("favoravel"), recomendacoes: [] }} query={query} today="2026-11-24" />);
    expect(screen.getByRole("heading", { name: "Nenhuma recomendação disponível" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Buscar uma praia" })).toHaveAttribute("href", "/");
  });
});
