import {
  parseAlert,
  parseBeach,
  parseClimate,
  parseMarine,
  parseMetricInterpretations,
  parseSources,
} from "@/features/beaches/services/beaches.service";
import { apiFetch, ApiError, isRecord, readEnum, readNumber, readString, readStringArray } from "@/lib/api";
import {
  OBJECTIVES,
  PERIODS,
  SITUATIONS,
  type RecommendationQuery,
  type Recommendations,
} from "@/types/api";

function parseRecommendations(value: unknown): Recommendations {
  if (!isRecord(value)) throw new ApiError("Resposta inválida da API: recomendações.", 502);
  const data = value.dados;
  if (!isRecord(data) || !Array.isArray(data.recomendacoes)) {
    throw new ApiError("Resposta inválida da API: recomendações.", 502);
  }
  return {
    objetivo: readEnum(data.objetivo, OBJECTIVES, "recomendacoes.objetivo"),
    data: readString(data.data, "recomendacoes.data"),
    periodo: readEnum(data.periodo, PERIODS, "recomendacoes.periodo"),
    geradoEm: readString(data.geradoEm, "recomendacoes.geradoEm"),
    recomendacoes: data.recomendacoes.map((item) => {
      if (!isRecord(item) || !Array.isArray(item.motivos) || !Array.isArray(item.alertas)) {
        throw new ApiError("Resposta inválida da API: recomendação.", 502);
      }
      const metricas = parseMetricInterpretations(item.metricas);
      return {
        posicao: readNumber(item.posicao, "recomendacao.posicao"),
        praia: parseBeach(item.praia),
        nota: readNumber(item.nota, "recomendacao.nota"),
        situacao: readEnum(item.situacao, SITUATIONS, "recomendacao.situacao"),
        motivos: readStringArray(item.motivos, "recomendacao.motivos"),
        alertas: item.alertas.map(parseAlert),
        confianca: readEnum(item.confianca, ["alta", "media", "baixa"], "recomendacao.confianca"),
        ...(metricas ? { metricas } : {}),
        clima: parseClimate(item.clima),
        mar: parseMarine(item.mar),
      };
    }),
    fontes: parseSources(data.fontes),
  };
}

export async function getRecommendations(query: RecommendationQuery): Promise<Recommendations> {
  const params = new URLSearchParams({
    objetivo: query.objetivo,
    data: query.data,
    periodo: query.periodo,
  });
  return apiFetch(`/recomendacoes?${params}`, parseRecommendations, 90_000, "no-store");
}
