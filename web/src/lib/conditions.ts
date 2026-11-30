import type { Objective, Period, Situation } from "@/types/api";

export const objectiveLabels: Record<Objective, string> = {
  relaxar: "Relaxar",
  banho: "Tomar banho",
  surf: "Surfar",
  criancas: "Ir com crianças",
};

export const objectiveVerdictLabels: Record<Objective, string> = {
  relaxar: "relaxar",
  banho: "banho",
  surf: "surf",
  criancas: "ir com crianças",
};

export const periodLabels: Record<Period, string> = {
  agora: "Agora",
  manha: "Manhã",
  tarde: "Tarde",
  dia: "Dia inteiro",
};

const situationPrefixes: Record<Situation, string> = {
  muito_favoravel: "Muito favorável",
  favoravel: "Favorável",
  moderada: "Condição moderada",
  pouco_favoravel: "Pouco favorável",
  desfavoravel: "Desfavorável",
};

export function situationLabel(situation: Situation, objective: Objective): string {
  return `${situationPrefixes[situation]} para ${objectiveVerdictLabels[objective]}`;
}

export function situationTone(situation: Situation): "positive" | "warning" | "negative" {
  if (situation === "muito_favoravel" || situation === "favoravel") return "positive";
  if (situation === "moderada") return "warning";
  return "negative";
}

export function isFavorable(situation: Situation): boolean {
  return situation === "muito_favoravel" || situation === "favoravel";
}

export function metric(value: number | null, unit: string, maximumFractionDigits = 0): string {
  if (value === null) return "Indisponível";
  return `${value.toLocaleString("pt-BR", { maximumFractionDigits })} ${unit}`;
}

export function confidenceLabel(confidence: "alta" | "media" | "baixa"): string {
  return { alta: "Confiança alta", media: "Confiança média", baixa: "Confiança baixa" }[confidence];
}
