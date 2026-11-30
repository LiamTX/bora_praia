export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number = 0,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function readString(value: unknown, field: string): string {
  if (typeof value !== "string" || value.length === 0) {
    throw new ApiError(`Resposta inválida da API: ${field}.`, 502);
  }
  return value;
}

export function readNumber(value: unknown, field: string): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new ApiError(`Resposta inválida da API: ${field}.`, 502);
  }
  return value;
}

export function readNullableNumber(value: unknown, field: string): number | null {
  if (value === null) return null;
  return readNumber(value, field);
}

export function readBoolean(value: unknown, field: string): boolean {
  if (typeof value !== "boolean") {
    throw new ApiError(`Resposta inválida da API: ${field}.`, 502);
  }
  return value;
}

export function readStringArray(value: unknown, field: string): string[] {
  if (!Array.isArray(value)) {
    throw new ApiError(`Resposta inválida da API: ${field}.`, 502);
  }
  return value.map((item, index) => readString(item, `${field}[${index}]`));
}

export function readEnum<T extends string>(
  value: unknown,
  values: readonly T[],
  field: string,
): T {
  if (typeof value !== "string" || !values.includes(value as T)) {
    throw new ApiError(`Resposta inválida da API: ${field}.`, 502);
  }
  return value as T;
}

export async function apiFetch<T>(
  path: string,
  parse: (value: unknown) => T,
  timeoutMs = 45_000,
  cache?: RequestCache,
): Promise<T> {
  const baseUrl = (process.env.API_URL ?? "http://localhost:3000/api/v1").replace(/\/$/, "");
  let response: Response;

  try {
    response = await fetch(`${baseUrl}${path}`, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(timeoutMs),
      ...(cache ? { cache } : {}),
    });
  } catch {
    throw new ApiError("Não foi possível conectar ao serviço de previsões.");
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new ApiError("O serviço de previsões retornou uma resposta inválida.", 502);
  }

  if (!response.ok) {
    const message = isRecord(payload) && typeof payload.message === "string"
      ? payload.message
      : "Não foi possível obter os dados solicitados.";
    throw new ApiError(message, response.status);
  }

  if (!isRecord(payload) || !("data" in payload)) {
    throw new ApiError("O envelope da API é inválido.", 502);
  }

  return parse(payload.data);
}
