import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ConditionMetrics } from "@/components/shared/condition-metrics";
import { conditionsFixture } from "@/test/fixtures";
import type { MetricInterpretations } from "@/types/api";

const metricas: MetricInterpretations = {
  vento: {
    nivel: "leve",
    rotulo: "Leve",
    escala: ["Leve", "Moderado", "Forte", "Muito forte"],
    indiceAtual: 0,
    impacto: "Para relaxar: pouco incômodo esperado com o vento.",
  },
  ondas: {
    nivel: "moderadas",
    rotulo: "Moderadas",
    escala: ["Baixas", "Moderadas", "Altas", "Muito altas"],
    indiceAtual: 1,
    impacto: "Para relaxar: ondas dentro do limite adotado nesta avaliação.",
  },
  chuva: {
    nivel: "baixa",
    rotulo: "Baixa",
    escala: ["Baixa", "Moderada", "Alta"],
    indiceAtual: 0,
    impacto: "Para relaxar: baixa chance de chuva no período.",
  },
};

describe("ConditionMetrics", () => {
  it("apresenta número, classificação, escala acessível e impacto para o objetivo", () => {
    render(<ConditionMetrics climate={conditionsFixture.clima} marine={conditionsFixture.mar} metricas={metricas} />);

    expect(screen.getByText("12 km/h")).toBeInTheDocument();
    expect(screen.getAllByText("Leve").length).toBeGreaterThan(0);
    expect(screen.getByText("Para relaxar: pouco incômodo esperado com o vento.")).toBeInTheDocument();
    const escala = screen.getByRole("group", { name: "Escala de vento" });
    expect(within(escala).getByText("Leve, nível atual")).toHaveAttribute("aria-current", "step");
    const niveis = within(escala).getByRole("list");
    expect(within(niveis).getByText("Muito forte")).toBeInTheDocument();
  });

  it("mantém a mesma escala quando o impacto muda de objetivo", () => {
    const { rerender } = render(<ConditionMetrics climate={conditionsFixture.clima} marine={conditionsFixture.mar} metricas={metricas} />);
    const surf: MetricInterpretations = {
      ...metricas,
      vento: { ...metricas.vento!, impacto: "Para surfar: o vento isolado não define a condição; considere também as ondas." },
    };

    rerender(<ConditionMetrics climate={conditionsFixture.clima} marine={conditionsFixture.mar} metricas={surf} />);

    const escala = screen.getByRole("group", { name: "Escala de vento" });
    expect(within(escala).getByText("Leve, nível atual")).toHaveAttribute("aria-current", "step");
    expect(screen.getByText(/Para surfar: o vento isolado/)).toBeInTheDocument();
    expect(screen.queryByText(/Para relaxar: pouco incômodo/)).not.toBeInTheDocument();
  });

  it("não cria escala ou impacto para métricas indisponíveis", () => {
    render(
      <ConditionMetrics
        climate={{ ...conditionsFixture.clima, velocidadeVentoMediaKmH: null, probabilidadeChuvaMaximaPct: null }}
        marine={{ ...conditionsFixture.mar, alturaOndaMaximaM: null }}
        metricas={{ vento: null, ondas: null, chuva: null }}
      />,
    );

    expect(screen.getAllByText("Indisponível")).toHaveLength(3);
    expect(screen.queryByRole("group")).not.toBeInTheDocument();
  });

  it("mantém a apresentação numérica quando a API ainda não envia interpretações", () => {
    render(<ConditionMetrics climate={conditionsFixture.clima} marine={conditionsFixture.mar} />);

    expect(screen.getByText("12 km/h")).toBeInTheDocument();
    expect(screen.queryByRole("group")).not.toBeInTheDocument();
  });

  it("mantém rajadas e temperatura em um grupo secundário no detalhe", () => {
    render(<ConditionMetrics climate={conditionsFixture.clima} marine={conditionsFixture.mar} metricas={metricas} detailed />);

    expect(screen.getByText("Rajadas")).toBeInTheDocument();
    expect(screen.getByText("25 km/h")).toBeInTheDocument();
    expect(screen.getByText("Temperatura")).toBeInTheDocument();
    expect(screen.getByText("25 °C")).toBeInTheDocument();
  });
});
