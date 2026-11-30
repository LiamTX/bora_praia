import { describe, expect, it } from "vitest";
import { normalizeSearch, popularBeaches, searchBeaches } from "@/features/beaches/lib/search";
import { beachFixture } from "@/test/fixtures";
import type { Beach } from "@/types/api";

const beaches: Beach[] = [
  beachFixture,
  { ...beachFixture, id: "jurere-tradicional", slug: "jurere-tradicional", nome: "Jurerê Tradicional" },
  { ...beachFixture, id: "forte", slug: "praia-do-forte", nome: "Praia do Forte", nomesAlternativos: ["Ponta Grossa"] },
  { ...beachFixture, id: "mole", slug: "praia-mole", nome: "Praia Mole", regiao: "Leste da ilha" },
];

describe("busca de praias", () => {
  it("normaliza acentos e maiúsculas", () => {
    expect(normalizeSearch("  JURERÊ ")).toBe("jurere");
    expect(searchBeaches(beaches, "jurere")[0]).toMatchObject({ label: "Jurerê Tradicional" });
  });

  it("aceita nomes alternativos fornecidos pela API", () => {
    expect(searchBeaches(beaches, "ponta grossa")[0]).toMatchObject({ label: "Praia do Forte" });
  });

  it("inclui regiões com a quantidade de locais", () => {
    expect(searchBeaches(beaches, "norte")).toContainEqual({
      type: "region",
      id: "region-norte-da-ilha",
      label: "Norte da ilha",
      region: "Norte da ilha",
      count: 3,
    });
  });

  it("retorna vazio para consulta vazia ou sem correspondência", () => {
    expect(searchBeaches(beaches, "")).toEqual([]);
    expect(searchBeaches(beaches, "inexistente")).toEqual([]);
  });

  it("prioriza os locais populares sem duplicar fallbacks", () => {
    expect(popularBeaches(beaches, ["praia-mole", "canasvieiras"], 3).map((beach) => beach.slug)).toEqual([
      "praia-mole",
      "canasvieiras",
      "jurere-tradicional",
    ]);
  });
});
