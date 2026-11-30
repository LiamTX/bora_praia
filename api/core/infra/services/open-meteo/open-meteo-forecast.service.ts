import { AppError } from '@application/error';
import {
    ForecastCoordinate,
    IOpenMeteoForecastService,
    OpenMeteoForecastResponseDTO,
} from '@domain/_services/open-meteo-forecast/open-meteo-forecast.service';
import { openMeteoRequest } from '@infra/services/open-meteo/open-meteo-client';
import { validateForecastResponse } from '@infra/services/open-meteo/open-meteo-response.validator';

export class OpenMeteoForecastService implements IOpenMeteoForecastService {
    async obterPrevisao(latitude: number, longitude: number): Promise<OpenMeteoForecastResponseDTO> {
        return (await this.obterPrevisoes([{ latitude, longitude }]))[0];
    }

    async obterPrevisoes(points: ForecastCoordinate[]): Promise<OpenMeteoForecastResponseDTO[]> {
        if (!points.length) return [];
        const params = new URLSearchParams({
            latitude: points.map((point) => String(point.latitude)).join(','),
            longitude: points.map((point) => String(point.longitude)).join(','),
            current: 'temperature_2m,apparent_temperature,precipitation,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m,wind_gusts_10m',
            hourly: 'temperature_2m,apparent_temperature,precipitation_probability,precipitation,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m,wind_gusts_10m',
            daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,sunrise,sunset,wind_speed_10m_max,wind_gusts_10m_max,wind_direction_10m_dominant',
            timezone: process.env.FORECAST_TIMEZONE || 'America/Sao_Paulo',
            forecast_days: process.env.FORECAST_DAYS || '7',
        });
        const baseUrl = process.env.OPEN_METEO_FORECAST_URL || 'https://api.open-meteo.com/v1/forecast';
        const body = await openMeteoRequest<OpenMeteoForecastResponseDTO | OpenMeteoForecastResponseDTO[]>(
            `${baseUrl}?${params.toString()}`,
        );
        const responses = Array.isArray(body) ? body : [body];
        if (responses.length !== points.length) throw new AppError('Quantidade de respostas de clima divergente.', 502);
        responses.forEach(validateForecastResponse);
        return responses;
    }
}
