import { cacheLife } from "next/cache";
import {
  apiFetch,
  ApiError,
  isRecord,
  readBoolean,
  readEnum,
  readNullableNumber,
  readNumber,
  readString,
  readStringArray,
} from "@/lib/api";
import {
  METRIC_LEVELS,
  OBJECTIVES,
  PERIODS,
  SITUATIONS,
  type Beach,
  type BeachAlert,
  type BeachConditions,
  type BeachDetail,
  type BeachEvaluation,
  type BeachForecast,
  type ClimatePeriod,
  type DataSource,
  type ForecastDay,
  type ForecastHour,
  type MarinePeriod,
  type MetricInterpretation,
  type MetricInterpretations,
  type Period,
} from "@/types/api";

function object(value: unknown, field: string): Record<string, unknown> {
  if (!isRecord(value)) throw new ApiError(`Resposta inválida da API: ${field}.`, 502);
  return value;
}

function nullableString(value: unknown, field: string): string | null {
  return value === null ? null : readString(value, field);
}

export function parseBeach(value: unknown): Beach {
  const beach = object(value, "praia");
  const result: Beach = {
    id: readString(beach.id, "praia.id"),
    slug: readString(beach.slug, "praia.slug"),
    nome: readString(beach.nome, "praia.nome"),
    regiao: readString(beach.regiao, "praia.regiao"),
    latitude: readNumber(beach.latitude, "praia.latitude"),
    longitude: readNumber(beach.longitude, "praia.longitude"),
  };
  if (typeof beach.municipio === "string") result.municipio = beach.municipio;
  if (Array.isArray(beach.nomesAlternativos)) {
    result.nomesAlternativos = readStringArray(beach.nomesAlternativos, "praia.nomesAlternativos");
  }
  if (typeof beach.segmentoDe === "string" || beach.segmentoDe === null) {
    result.segmentoDe = beach.segmentoDe;
  }
  return result;
}

export function parseBeachDetail(value: unknown): BeachDetail {
  const beach = object(value, "praia");
  const characteristics = object(beach.caracteristicas, "praia.caracteristicas");
  return {
    ...parseBeach(beach),
    caracteristicas: {
      indicadaParaBanho: readBoolean(
        characteristics.indicadaParaBanho,
        "caracteristicas.indicadaParaBanho",
      ),
      indicadaParaSurf: readBoolean(
        characteristics.indicadaParaSurf,
        "caracteristicas.indicadaParaSurf",
      ),
      possuiTrechosProtegidos: readBoolean(
        characteristics.possuiTrechosProtegidos,
        "caracteristicas.possuiTrechosProtegidos",
      ),
      observacoes: readStringArray(characteristics.observacoes, "caracteristicas.observacoes"),
    },
  };
}

export function parseClimate(value: unknown): ClimatePeriod {
  const climate = object(value, "clima");
  return {
    temperaturaMediaC: readNullableNumber(climate.temperaturaMediaC, "clima.temperaturaMediaC"),
    sensacaoTermicaMediaC: readNullableNumber(
      climate.sensacaoTermicaMediaC,
      "clima.sensacaoTermicaMediaC",
    ),
    probabilidadeChuvaMaximaPct: readNullableNumber(
      climate.probabilidadeChuvaMaximaPct,
      "clima.probabilidadeChuvaMaximaPct",
    ),
    precipitacaoTotalMm: readNullableNumber(climate.precipitacaoTotalMm, "clima.precipitacaoTotalMm"),
    velocidadeVentoMediaKmH: readNullableNumber(
      climate.velocidadeVentoMediaKmH,
      "clima.velocidadeVentoMediaKmH",
    ),
    velocidadeRajadaMaximaKmH: readNullableNumber(
      climate.velocidadeRajadaMaximaKmH,
      "clima.velocidadeRajadaMaximaKmH",
    ),
    direcaoVentoPredominanteGraus: readNullableNumber(
      climate.direcaoVentoPredominanteGraus,
      "clima.direcaoVentoPredominanteGraus",
    ),
    codigoTempo: readNullableNumber(climate.codigoTempo, "clima.codigoTempo"),
  };
}

export function parseMarine(value: unknown): MarinePeriod {
  const marine = object(value, "mar");
  return {
    alturaOndaMediaM: readNullableNumber(marine.alturaOndaMediaM, "mar.alturaOndaMediaM"),
    alturaOndaMaximaM: readNullableNumber(marine.alturaOndaMaximaM, "mar.alturaOndaMaximaM"),
    direcaoOndaPredominanteGraus: readNullableNumber(
      marine.direcaoOndaPredominanteGraus,
      "mar.direcaoOndaPredominanteGraus",
    ),
    periodoOndaMaximoS: readNullableNumber(marine.periodoOndaMaximoS, "mar.periodoOndaMaximoS"),
    alturaSwellMaximaM: readNullableNumber(marine.alturaSwellMaximaM, "mar.alturaSwellMaximaM"),
    direcaoSwellPredominanteGraus: readNullableNumber(
      marine.direcaoSwellPredominanteGraus,
      "mar.direcaoSwellPredominanteGraus",
    ),
    periodoSwellMaximoS: readNullableNumber(marine.periodoSwellMaximoS, "mar.periodoSwellMaximoS"),
    temperaturaSuperficieAguaMediaC: readNullableNumber(
      marine.temperaturaSuperficieAguaMediaC,
      "mar.temperaturaSuperficieAguaMediaC",
    ),
  };
}

export function parseAlert(value: unknown): BeachAlert {
  const alert = object(value, "alerta");
  return {
    codigo: readString(alert.codigo, "alerta.codigo"),
    mensagem: readString(alert.mensagem, "alerta.mensagem"),
    severidade: readEnum(alert.severidade, ["informativa", "atencao", "critica"], "alerta.severidade"),
    fonte: typeof alert.fonte === "string" ? alert.fonte : null,
    atualizadoEm: typeof alert.atualizadoEm === "string" ? alert.atualizadoEm : null,
  };
}

function parseMetricInterpretation(value: unknown, field: string): MetricInterpretation | null {
  if (value === null) return null;
  const interpretation = object(value, field);
  const escala = readStringArray(interpretation.escala, `${field}.escala`);
  const indiceAtual = readNumber(interpretation.indiceAtual, `${field}.indiceAtual`);
  if (!Number.isInteger(indiceAtual) || indiceAtual < 0 || indiceAtual >= escala.length) {
    throw new ApiError(`Resposta inválida da API: ${field}.indiceAtual.`, 502);
  }
  return {
    nivel: readEnum(interpretation.nivel, METRIC_LEVELS, `${field}.nivel`),
    rotulo: readString(interpretation.rotulo, `${field}.rotulo`),
    escala,
    indiceAtual,
    impacto: readString(interpretation.impacto, `${field}.impacto`),
  };
}

export function parseMetricInterpretations(value: unknown): MetricInterpretations | undefined {
  if (value === undefined) return undefined;
  const metrics = object(value, "metricas");
  return {
    vento: parseMetricInterpretation(metrics.vento, "metricas.vento"),
    ondas: parseMetricInterpretation(metrics.ondas, "metricas.ondas"),
    chuva: parseMetricInterpretation(metrics.chuva, "metricas.chuva"),
  };
}

export function parseEvaluation(value: unknown): BeachEvaluation {
  const evaluation = object(value, "avaliacao");
  if (!Array.isArray(evaluation.motivos) || !Array.isArray(evaluation.alertas)) {
    throw new ApiError("Resposta inválida da API: avaliação.", 502);
  }
  const metricas = parseMetricInterpretations(evaluation.metricas);
  return {
    nota: readNumber(evaluation.nota, "avaliacao.nota"),
    situacao: readEnum(evaluation.situacao, SITUATIONS, "avaliacao.situacao"),
    motivos: readStringArray(evaluation.motivos, "avaliacao.motivos"),
    alertas: evaluation.alertas.map(parseAlert),
    confianca: readEnum(evaluation.confianca, ["alta", "media", "baixa"], "avaliacao.confianca"),
    ...(metricas ? { metricas } : {}),
  };
}

export function parseSources(value: unknown): DataSource[] {
  if (!Array.isArray(value)) throw new ApiError("Resposta inválida da API: fontes.", 502);
  return value.map((item) => {
    const source = object(item, "fonte");
    return {
      nome: readEnum(source.nome, ["open-meteo-forecast", "open-meteo-marine"], "fonte.nome"),
      consultadoEm: readString(source.consultadoEm, "fonte.consultadoEm"),
    };
  });
}

function parseMetadata(value: Record<string, unknown>) {
  return {
    status: readEnum(value.status, ["fresh", "stale", "partial", "failed"] as const, "previsao.status"),
    geradoEm: nullableString(value.geradoEm, "previsao.geradoEm"),
    atualizadoEm: nullableString(value.atualizadoEm, "previsao.atualizadoEm"),
    expiraEm: nullableString(value.expiraEm, "previsao.expiraEm"),
    fontes: parseSources(value.fontes),
  };
}

export function parseConditions(value: unknown): BeachConditions {
  const conditions = object(value, "condicoes");
  const evaluations = object(conditions.avaliacoes, "avaliacoes");
  return {
    praia: parseBeach(conditions.praia),
    data: readString(conditions.data, "condicoes.data"),
    periodo: readEnum(conditions.periodo, PERIODS, "condicoes.periodo"),
    ...parseMetadata(conditions),
    clima: parseClimate(conditions.clima),
    mar: parseMarine(conditions.mar),
    avaliacoes: Object.fromEntries(
      OBJECTIVES.map((objective) => [objective, parseEvaluation(evaluations[objective])]),
    ) as BeachConditions["avaliacoes"],
  };
}

export function parseForecast(value: unknown): BeachForecast {
  const forecast = object(value, "previsao");
  const result: BeachForecast = {
    praia: parseBeach(forecast.praia),
    ...parseMetadata(forecast),
  };
  if (typeof forecast.data === "string") result.data = forecast.data;
  if (Array.isArray(forecast.dias)) {
    result.dias = forecast.dias.map((item): ForecastDay => {
      const day = object(item, "previsao.dia");
      const periods = object(day.periodos, "previsao.dia.periodos");
      return {
        data: readString(day.data, "previsao.dia.data"),
        nascerSol: nullableString(day.nascerSol, "previsao.dia.nascerSol"),
        porDoSol: nullableString(day.porDoSol, "previsao.dia.porDoSol"),
        periodos: Object.fromEntries(
          (["manha", "tarde", "dia"] as const).map((period) => {
            const values = object(periods[period], `previsao.dia.periodos.${period}`);
            return [period, { clima: parseClimate(values.clima), mar: parseMarine(values.mar) }];
          }),
        ) as ForecastDay["periodos"],
      };
    });
  }
  if (Array.isArray(forecast.horarios)) {
    result.horarios = forecast.horarios.map((item): ForecastHour => {
      const hour = object(item, "previsao.horario");
      return {
        horario: readString(hour.horario, "previsao.horario.horario"),
        clima: parseClimate(hour.clima),
        mar: parseMarine(hour.mar),
      };
    });
  }
  return result;
}

export async function listBeaches(): Promise<Beach[]> {
  "use cache";
  cacheLife({ stale: 3600, revalidate: 86_400, expire: 604_800 });
  return apiFetch("/praias", (value) => {
    const data = object(value, "data");
    if (!Array.isArray(data.dados)) throw new ApiError("Resposta inválida da API: praias.", 502);
    return data.dados.map(parseBeach);
  });
}

export async function getBeach(slug: string): Promise<BeachDetail> {
  "use cache";
  cacheLife({ stale: 3600, revalidate: 86_400, expire: 604_800 });
  return apiFetch(`/praias/${encodeURIComponent(slug)}`, (value) => {
    const data = object(value, "data");
    return parseBeachDetail(data.dados);
  });
}

export async function getBeachConditions(
  slug: string,
  data: string,
  periodo: Period,
): Promise<BeachConditions> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 900, expire: 3600 });
  const query = new URLSearchParams({ data, periodo });
  return apiFetch(`/praias/${encodeURIComponent(slug)}/condicoes?${query}`, (value) => {
    const body = object(value, "data");
    return parseConditions(body.dados);
  });
}

export async function getBeachForecast(
  slug: string,
  query: { dias: number } | { data: string },
): Promise<BeachForecast> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 900, expire: 3600 });
  const params = new URLSearchParams(
    "dias" in query ? { dias: String(query.dias) } : { data: query.data },
  );
  return apiFetch(`/praias/${encodeURIComponent(slug)}/previsao?${params}`, (value) => {
    const body = object(value, "data");
    return parseForecast(body.dados);
  });
}
