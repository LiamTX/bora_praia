import { describe, expect, it } from "vitest";
import { isFavorable, metric, situationLabel } from "@/lib/conditions";

describe("apresentação das condições", () => {
  it("usa texto explícito para cada condição", () => {
    expect(situationLabel("favoravel", "relaxar")).toBe("Favorável para relaxar");
    expect(situationLabel("pouco_favoravel", "banho")).toBe("Pouco favorável para banho");
    expect(situationLabel("desfavoravel", "criancas")).toBe("Desfavorável para ir com crianças");
  });

  it("não converte ausência de medição em zero", () => {
    expect(metric(null, "km/h")).toBe("Indisponível");
    expect(metric(0, "%")).toBe("0 %");
    expect(metric(0.65, "m", 1)).toBe("0,7 m");
  });

  it("só destaca condições favoráveis como ideais", () => {
    expect(isFavorable("muito_favoravel")).toBe(true);
    expect(isFavorable("favoravel")).toBe(true);
    expect(isFavorable("moderada")).toBe(false);
    expect(isFavorable("desfavoravel")).toBe(false);
  });
});
