import { afterEach, describe, expect, it, vi } from "vitest";
import {
  getBeach,
  getBeachConditions,
  getBeachForecast,
  listBeaches,
  parseConditions,
} from "@/features/beaches/services/beaches.service";
import { beachFixture, conditionsFixture, forecastDayFixture } from "@/test/fixtures";

vi.mock("next/cache", () => ({ cacheLife: vi.fn() }));

function response(dados: unknown): Response {
  return Response.json({ data: { dados }, statusCode: 200, message: null });
}

afterEach(() => vi.unstubAllGlobals());

describe("services de praias", () => {
  it("usa GET /praias para o catálogo da busca", async () => {
    const fetchMock = vi.fn().mockResolvedValue(response([beachFixture]));
    vi.stubGlobal("fetch", fetchMock);
    await expect(listBeaches()).resolves.toEqual([beachFixture]);
    expect(fetchMock.mock.calls[0][0]).toBe("http://localhost:3000/api/v1/praias");
  });

  it("usa GET /praias/:slug e preserva as características do detalhe", async () => {
    const detail = {
      ...beachFixture,
      caracteristicas: {
        indicadaParaBanho: true,
        indicadaParaSurf: false,
        possuiTrechosProtegidos: true,
        observacoes: ["Enseada urbanizada."],
      },
    };
    const fetchMock = vi.fn().mockResolvedValue(response(detail));
    vi.stubGlobal("fetch", fetchMock);
    await expect(getBeach("canasvieiras")).resolves.toEqual(detail);
    expect(fetchMock.mock.calls[0][0]).toBe("http://localhost:3000/api/v1/praias/canasvieiras");
  });

  it("envia data e período para GET /praias/:slug/condicoes", async () => {
    const fetchMock = vi.fn().mockResolvedValue(response(conditionsFixture));
    vi.stubGlobal("fetch", fetchMock);
    await expect(getBeachConditions("canasvieiras", "2026-11-25", "tarde")).resolves.toMatchObject({
      status: "fresh",
      data: "2026-11-24",
    });
    expect(fetchMock.mock.calls[0][0]).toBe(
      "http://localhost:3000/api/v1/praias/canasvieiras/condicoes?data=2026-11-25&periodo=tarde",
    );
  });

  it("preserva as interpretações e aceita avaliações antigas sem o campo", () => {
    const metricas = {
      vento: {
        nivel: "leve",
        rotulo: "Leve",
        escala: ["Leve", "Moderado", "Forte", "Muito forte"],
        indiceAtual: 0,
        impacto: "Para relaxar: pouco incômodo esperado com o vento.",
      },
      ondas: null,
      chuva: null,
    };
    const conditions = parseConditions({
      ...conditionsFixture,
      avaliacoes: {
        ...conditionsFixture.avaliacoes,
        relaxar: { ...conditionsFixture.avaliacoes.relaxar, metricas },
      },
    });

    expect(conditions.avaliacoes.relaxar.metricas).toEqual(metricas);
    expect(conditions.avaliacoes.banho.metricas).toBeUndefined();
  });

  it("rejeita uma interpretação com índice fora da escala", () => {
    const evaluation = conditionsFixture.avaliacoes.relaxar;
    const metricas = {
      vento: {
        nivel: "leve",
        rotulo: "Leve",
        escala: ["Leve", "Moderado"],
        indiceAtual: 2,
        impacto: "Impacto inválido.",
      },
      ondas: null,
      chuva: null,
    };

    expect(() => parseConditions({
      ...conditionsFixture,
      avaliacoes: {
        ...conditionsFixture.avaliacoes,
        relaxar: { ...evaluation, metricas },
      },
    })).toThrow("metricas.vento.indiceAtual");
  });

  it("aceita metadados nulos e status parcial nas condições", () => {
    const conditions = parseConditions({
      ...conditionsFixture,
      status: "partial",
      geradoEm: null,
      atualizadoEm: null,
      expiraEm: null,
    });
    expect(conditions.status).toBe("partial");
    expect(conditions.atualizadoEm).toBeNull();
    expect(conditions.expiraEm).toBeNull();
  });

  it("usa GET /praias/:slug/previsao?dias=4 no resumo agregado", async () => {
    const forecast = {
      praia: beachFixture,
      status: "fresh",
      geradoEm: "2026-11-24T12:00:00.000Z",
      atualizadoEm: "2026-11-24T12:00:00.000Z",
      expiraEm: "2026-11-24T14:00:00.000Z",
      fontes: [],
      dias: [forecastDayFixture],
    };
    const fetchMock = vi.fn().mockResolvedValue(response(forecast));
    vi.stubGlobal("fetch", fetchMock);
    const result = await getBeachForecast("canasvieiras", { dias: 4 });
    expect(result.dias?.[0]).toEqual(forecastDayFixture);
    expect(fetchMock.mock.calls[0][0]).toBe(
      "http://localhost:3000/api/v1/praias/canasvieiras/previsao?dias=4",
    );
  });
});
