import type { Beach } from "@/types/api";

export type SearchResult =
  | { type: "beach"; id: string; label: string; beach: Beach }
  | { type: "region"; id: string; label: string; region: string; count: number };

export function normalizeSearch(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt-BR")
    .trim();
}

export function searchBeaches(beaches: Beach[], query: string, limit = 12): SearchResult[] {
  const normalized = normalizeSearch(query);
  if (!normalized) return [];

  const matchingBeaches = beaches.filter((beach) => {
    const searchable = [
      beach.nome,
      beach.slug.replaceAll("-", " "),
      beach.regiao,
      beach.municipio ?? "",
      ...(beach.nomesAlternativos ?? []),
    ];
    return searchable.some((value) => normalizeSearch(value).includes(normalized));
  });

  const beachResults: SearchResult[] = matchingBeaches.slice(0, limit).map((beach) => ({
    type: "beach",
    id: `beach-${beach.slug}`,
    label: beach.nome,
    beach,
  }));

  const regionResults: SearchResult[] = [...new Set(beaches.map((beach) => beach.regiao))]
    .filter((region) => normalizeSearch(region).includes(normalized))
    .map((region) => ({
      type: "region",
      id: `region-${normalizeSearch(region).replaceAll(" ", "-")}`,
      label: region,
      region,
      count: beaches.filter((beach) => beach.regiao === region).length,
    }));

  return [...beachResults, ...regionResults].slice(0, limit);
}

export function popularBeaches(beaches: Beach[], popularSlugs: readonly string[], limit = 4): Beach[] {
  const popular = popularSlugs
    .map((slug) => beaches.find((beach) => beach.slug === slug))
    .filter((beach): beach is Beach => Boolean(beach));
  const fallback = beaches.filter((beach) => !popularSlugs.includes(beach.slug));
  return [...popular, ...fallback].slice(0, limit);
}
