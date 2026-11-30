export const OBJECTIVES = ["relaxar", "banho", "surf", "criancas"] as const;
export const PERIODS = ["agora", "manha", "tarde", "dia"] as const;
export const SITUATIONS = [
  "muito_favoravel",
  "favoravel",
  "moderada",
  "pouco_favoravel",
  "desfavoravel",
] as const;

export type Objective = (typeof OBJECTIVES)[number];
export type Period = (typeof PERIODS)[number];
export type Situation = (typeof SITUATIONS)[number];
export type Confidence = "alta" | "media" | "baixa";
export type AlertSeverity = "informativa" | "atencao" | "critica";
export const METRIC_LEVELS = [
  "leve",
  "moderado",
  "forte",
  "muito_forte",
  "baixas",
  "moderadas",
  "altas",
  "muito_altas",
  "baixa",
  "moderada",
  "alta",
] as const;
export type MetricLevel = (typeof METRIC_LEVELS)[number];

export interface MetricInterpretation {
  nivel: MetricLevel;
  rotulo: string;
  escala: string[];
  indiceAtual: number;
  impacto: string;
}

export interface MetricInterpretations {
  vento: MetricInterpretation | null;
  ondas: MetricInterpretation | null;
  chuva: MetricInterpretation | null;
}

export interface Beach {
  id: string;
  slug: string;
  nome: string;
  regiao: string;
  latitude: number;
  longitude: number;
  municipio?: string;
  nomesAlternativos?: string[];
  segmentoDe?: string | null;
}

export interface BeachCharacteristics {
  indicadaParaBanho: boolean;
  indicadaParaSurf: boolean;
  possuiTrechosProtegidos: boolean;
  observacoes: string[];
}

export interface BeachDetail extends Beach {
  caracteristicas: BeachCharacteristics;
}

export interface ClimatePeriod {
  temperaturaMediaC: number | null;
  sensacaoTermicaMediaC: number | null;
  probabilidadeChuvaMaximaPct: number | null;
  precipitacaoTotalMm: number | null;
  velocidadeVentoMediaKmH: number | null;
  velocidadeRajadaMaximaKmH: number | null;
  direcaoVentoPredominanteGraus: number | null;
  codigoTempo: number | null;
}

export interface MarinePeriod {
  alturaOndaMediaM: number | null;
  alturaOndaMaximaM: number | null;
  direcaoOndaPredominanteGraus: number | null;
  periodoOndaMaximoS: number | null;
  alturaSwellMaximaM: number | null;
  direcaoSwellPredominanteGraus: number | null;
  periodoSwellMaximoS: number | null;
  temperaturaSuperficieAguaMediaC: number | null;
}

export interface BeachAlert {
  codigo: string;
  mensagem: string;
  severidade: AlertSeverity;
  fonte: string | null;
  atualizadoEm: string | null;
}

export interface BeachEvaluation {
  nota: number;
  situacao: Situation;
  motivos: string[];
  alertas: BeachAlert[];
  confianca: Confidence;
  metricas?: MetricInterpretations;
}

export interface DataSource {
  nome: "open-meteo-forecast" | "open-meteo-marine";
  consultadoEm: string;
}

export type ForecastStatus = "fresh" | "stale" | "partial" | "failed";
export type DailyPeriod = "manha" | "tarde" | "dia";

export interface ForecastMetadata {
  status: ForecastStatus;
  geradoEm: string | null;
  atualizadoEm: string | null;
  expiraEm: string | null;
  fontes: DataSource[];
}

export interface BeachConditions extends ForecastMetadata {
  praia: Beach;
  data: string;
  periodo: Period;
  clima: ClimatePeriod;
  mar: MarinePeriod;
  avaliacoes: Record<Objective, BeachEvaluation>;
}

export interface ForecastPeriod {
  clima: ClimatePeriod;
  mar: MarinePeriod;
}

export interface ForecastDay {
  data: string;
  nascerSol: string | null;
  porDoSol: string | null;
  periodos: Record<DailyPeriod, ForecastPeriod>;
}

export interface ForecastHour extends ForecastPeriod {
  horario: string;
}

export interface BeachForecast extends ForecastMetadata {
  praia: Beach;
  dias?: ForecastDay[];
  data?: string;
  horarios?: ForecastHour[];
}

export interface BeachRecommendation {
  posicao: number;
  praia: Beach;
  nota: number;
  situacao: Situation;
  motivos: string[];
  alertas: BeachAlert[];
  confianca: Confidence;
  metricas?: MetricInterpretations;
  clima: ClimatePeriod;
  mar: MarinePeriod;
}

export interface Recommendations {
  objetivo: Objective;
  data: string;
  periodo: Period;
  geradoEm: string;
  recomendacoes: BeachRecommendation[];
  fontes: DataSource[];
}

export interface RecommendationQuery {
  objetivo: Objective;
  data: string;
  periodo: Period;
}
