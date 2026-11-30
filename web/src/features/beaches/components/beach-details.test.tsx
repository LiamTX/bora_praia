import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BeachDetails } from "@/features/beaches/components/beach-details";
import { beachFixture, conditionsFixture } from "@/test/fixtures";

describe("BeachDetails", () => {
  it("usa as interpretações do objetivo selecionado nas condições previstas", () => {
    const conditions = {
      ...conditionsFixture,
      avaliacoes: {
        ...conditionsFixture.avaliacoes,
        relaxar: {
          ...conditionsFixture.avaliacoes.relaxar,
          metricas: {
            vento: {
              nivel: "leve" as const,
              rotulo: "Leve",
              escala: ["Leve", "Moderado", "Forte", "Muito forte"],
              indiceAtual: 0,
              impacto: "Para relaxar: pouco incômodo esperado com o vento.",
            },
            ondas: null,
            chuva: null,
          },
        },
      },
    };

    render(
      <BeachDetails
        beach={{
          ...beachFixture,
          caracteristicas: {
            indicadaParaBanho: true,
            indicadaParaSurf: false,
            possuiTrechosProtegidos: true,
            observacoes: [],
          },
        }}
        conditions={conditions}
        forecasts={[]}
        objective="relaxar"
        date="2026-11-24"
        period="dia"
        today="2026-11-24"
      />,
    );

    expect(screen.getByRole("heading", { name: "Condições previstas" })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Escala de vento" })).toBeInTheDocument();
    expect(screen.getByText("Para relaxar: pouco incômodo esperado com o vento.")).toBeInTheDocument();
    expect(screen.getByText("Rajadas")).toBeInTheDocument();
  });
});
