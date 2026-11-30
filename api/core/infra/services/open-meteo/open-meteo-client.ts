import { AppError } from '@application/error';
import { OpenMeteoErrorResponseDTO } from '@domain/_services/open-meteo-forecast/open-meteo-forecast.service';

function integerEnv(name: string, fallback: number): number {
    const value = Number(process.env[name]);
    return Number.isInteger(value) && value >= 0 ? value : fallback;
}

function sleep(milliseconds: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

class OpenMeteoRequestError extends Error {
    constructor(message: string, readonly temporary: boolean) {
        super(message);
    }
}

export async function openMeteoRequest<T extends object>(url: string): Promise<T> {
    const timeoutMs = integerEnv('OPEN_METEO_TIMEOUT_MS', 10000);
    const retries = integerEnv('OPEN_METEO_RETRIES', 2);
    const retryDelayMs = integerEnv('OPEN_METEO_RETRY_DELAY_MS', 500);
    let lastError: Error = new Error('Falha desconhecida na API externa.');

    for (let attempt = 0; attempt <= retries; attempt++) {
        let temporary = false;
        try {
            const response = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
            const body = (await response.json()) as T | OpenMeteoErrorResponseDTO;
            if (!response.ok || ('error' in body && body.error === true)) {
                const reason = 'reason' in body ? body.reason : `Open-Meteo respondeu HTTP ${response.status}.`;
                temporary = response.status === 408 || response.status === 429 || response.status >= 500 || !response.status;
                throw new OpenMeteoRequestError(reason, temporary);
            }
            return body as T;
        } catch (error) {
            lastError = error instanceof Error ? error : new Error('Falha na API externa.');
            temporary = error instanceof OpenMeteoRequestError ? error.temporary : true;
            if (attempt < retries && temporary) {
                await sleep(retryDelayMs * 2 ** attempt);
                continue;
            }
            break;
        }
    }

    throw new AppError(lastError.message, 502);
}
