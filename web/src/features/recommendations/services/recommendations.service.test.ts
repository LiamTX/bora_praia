import { afterEach, describe, expect, it, vi } from "vitest";
import { getRecommendations } from "@/features/recommendations/services/recommendations.service";
import { recommendationFixture } from "@/test/fixtures";

afterEach(() => vi.unstubAllGlobals());

describe("service de recomendações", () => {
  it("envia objetivo, data e período e valida o ranking", async () => {
    const metricas = {
      vento: {
        nivel: "leve",
        rotulo: "Leve",
        escala: ["Leve", "Moderado", "Forte", "Muito forte"],
        indiceAtual: 0,
        impacto: "Para surfar: o vento isolado não define a condição; considere também as ondas.",
      },
      ondas: null,
      chuva: null,
    };
    const payload = {
      objetivo: "surf",
      data: "2026-11-25",
      periodo: "tarde",
      geradoEm: "2026-11-24T12:00:00.000Z",
      recomendacoes: [{ ...recommendationFixture, metricas }],
      fontes: [],
    };
    const fetchMock = vi.fn().mockResolvedValue(Response.json({
      data: { dados: payload },
      statusCode: 200,
      message: null,
    }));
    vi.stubGlobal("fetch", fetchMock);
    const result = await getRecommendations({ objetivo: "surf", data: "2026-11-25", periodo: "tarde" });
    expect(result.recomendacoes[0].praia.nome).toBe("Canasvieiras");
    expect(result.recomendacoes[0].metricas).toEqual(metricas);
    expect(fetchMock.mock.calls[0][0]).toBe(
      "http://localhost:3000/api/v1/recomendacoes?objetivo=surf&data=2026-11-25&periodo=tarde",
    );
    expect(fetchMock.mock.calls[0][1]).toEqual(expect.objectContaining({ cache: "no-store" }));
  });
});
