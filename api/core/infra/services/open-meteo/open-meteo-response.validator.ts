import { AppError } from '@application/error';
import { OpenMeteoForecastResponseDTO } from '@domain/_services/open-meteo-forecast/open-meteo-forecast.service';
import { OpenMeteoMarineResponseDTO } from '@domain/_services/open-meteo-marine/open-meteo-marine.service';

function validateArrays(payload: object, group: string, fields: string[]): void {
    const value = payload[group];
    if (!value || !Array.isArray(value.time) || value.time.length === 0) {
        throw new AppError(`Resposta externa sem ${group}.time.`, 502);
    }
    for (const field of fields) {
        if (!Array.isArray(value[field]) || value[field].length !== value.time.length) {
            throw new AppError(`Resposta externa incompleta em ${group}.${field}.`, 502);
        }
    }
    if (value.time.some((time) => typeof time !== 'string' || !time)) {
        throw new AppError(`Resposta externa com horários inválidos em ${group}.`, 502);
    }
}

export function validateForecastResponse(payload: OpenMeteoForecastResponseDTO): void {
    if (!payload || typeof payload !== 'object' || !payload.current) {
        throw new AppError('Resposta de clima sem condições atuais.', 502);
    }
    validateArrays(payload, 'hourly', [
        'temperature_2m', 'apparent_temperature', 'precipitation_probability', 'precipitation',
        'weather_code', 'cloud_cover', 'wind_speed_10m', 'wind_direction_10m', 'wind_gusts_10m',
    ]);
    validateArrays(payload, 'daily', [
        'weather_code', 'temperature_2m_max', 'temperature_2m_min', 'precipitation_sum',
        'precipitation_probability_max', 'sunrise', 'sunset', 'wind_speed_10m_max',
        'wind_gusts_10m_max', 'wind_direction_10m_dominant',
    ]);
}

export function validateMarineResponse(payload: OpenMeteoMarineResponseDTO): void {
    if (!payload || typeof payload !== 'object') throw new AppError('Resposta marinha inválida.', 502);
    validateArrays(payload, 'hourly', [
        'wave_height', 'wave_direction', 'wave_period', 'swell_wave_height',
        'swell_wave_direction', 'swell_wave_period', 'sea_surface_temperature',
    ]);
    validateArrays(payload, 'daily', [
        'wave_height_max', 'wave_direction_dominant', 'wave_period_max',
        'swell_wave_height_max', 'swell_wave_direction_dominant', 'swell_wave_period_max',
    ]);
}
