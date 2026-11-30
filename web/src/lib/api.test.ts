import { afterEach, describe, expect, it, vi } from "vitest";
import { apiFetch, ApiError } from "@/lib/api";
import { parseClimate } from "@/features/beaches/services/beaches.service";
import { conditionsFixture } from "@/test/fixtures";

afterEach(() => vi.unstubAllGlobals());

describe("borda da API", () => {
  it("lê o envelope e devolve os dados validados", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({
      data: { value: 42 },
      statusCode: 200,
      message: null,
    })));
    await expect(apiFetch("/teste", (value) => {
      expect(value).toEqual({ value: 42 });
      return "ok";
    })).resolves.toBe("ok");
  });

  it("preserva valores nulos das métricas", () => {
    const climate = parseClimate({ ...conditionsFixture.clima, velocidadeVentoMediaKmH: null });
    expect(climate.velocidadeVentoMediaKmH).toBeNull();
    expect(climate.temperaturaMediaC).toBe(25);
  });

  it("usa a mensagem útil de erro da API", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json(
      { data: null, statusCode: 422, message: "Local não ativado." },
      { status: 422 },
    )));
    const request = apiFetch("/teste", (value) => value);
    await expect(request).rejects.toEqual(new ApiError("Local não ativado.", 422));
  });

  it("não transforma falha de transporte em dados vazios", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("offline")));
    await expect(apiFetch("/teste", (value) => value)).rejects.toThrow("Não foi possível conectar");
  });
});
