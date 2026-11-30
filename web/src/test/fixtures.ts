import type { Beach, BeachConditions, BeachEvaluation, BeachRecommendation, ForecastDay } from "@/types/api";

export const beachFixture: Beach = {
  id: "canasvieiras",
  slug: "canasvieiras",
  nome: "Canasvieiras",
  regiao: "Norte da ilha",
  latitude: -27.42776,
  longitude: -48.47231,
};

export const evaluationFixture: BeachEvaluation = {
  nota: 82,
  situacao: "muito_favoravel",
  motivos: ["A probabilidade máxima de chuva é baixa (10%)."],
  alertas: [],
  confianca: "alta",
};

export const conditionsFixture: BeachConditions = {
  praia: beachFixture,
  data: "2026-11-24",
  periodo: "dia",
  status: "fresh",
  geradoEm: "2026-11-24T12:00:00.000Z",
  atualizadoEm: "2026-11-24T12:00:00.000Z",
  expiraEm: "2026-11-24T14:00:00.000Z",
  clima: {
    temperaturaMediaC: 25,
    sensacaoTermicaMediaC: 26,
    probabilidadeChuvaMaximaPct: 10,
    precipitacaoTotalMm: 0,
    velocidadeVentoMediaKmH: 12,
    velocidadeRajadaMaximaKmH: 25,
    direcaoVentoPredominanteGraus: 90,
    codigoTempo: 1,
  },
  mar: {
    alturaOndaMediaM: 0.4,
    alturaOndaMaximaM: 0.6,
    direcaoOndaPredominanteGraus: 90,
    periodoOndaMaximoS: 8,
    alturaSwellMaximaM: 0.5,
    direcaoSwellPredominanteGraus: 90,
    periodoSwellMaximoS: 9,
    temperaturaSuperficieAguaMediaC: 23,
  },
  avaliacoes: {
    relaxar: evaluationFixture,
    banho: evaluationFixture,
    surf: evaluationFixture,
    criancas: evaluationFixture,
  },
  fontes: [
    { nome: "open-meteo-forecast", consultadoEm: "2026-11-24T12:00:00.000Z" },
    { nome: "open-meteo-marine", consultadoEm: "2026-11-24T12:00:00.000Z" },
  ],
};

export const forecastDayFixture: ForecastDay = {
  data: "2026-11-25",
  nascerSol: "2026-11-25T05:11",
  porDoSol: "2026-11-25T18:50",
  periodos: {
    manha: { clima: conditionsFixture.clima, mar: conditionsFixture.mar },
    tarde: { clima: conditionsFixture.clima, mar: conditionsFixture.mar },
    dia: { clima: conditionsFixture.clima, mar: conditionsFixture.mar },
  },
};

export const recommendationFixture: BeachRecommendation = {
  posicao: 1,
  praia: beachFixture,
  nota: evaluationFixture.nota,
  situacao: evaluationFixture.situacao,
  motivos: evaluationFixture.motivos,
  alertas: evaluationFixture.alertas,
  confianca: evaluationFixture.confianca,
  clima: conditionsFixture.clima,
  mar: conditionsFixture.mar,
};
