import { AppError } from '@application/error';
import { ForecastCoordinate } from '@domain/_services/open-meteo-forecast/open-meteo-forecast.service';
import {
    IOpenMeteoMarineService,
    OpenMeteoMarineResponseDTO,
} from '@domain/_services/open-meteo-marine/open-meteo-marine.service';
import { openMeteoRequest } from '@infra/services/open-meteo/open-meteo-client';
import { validateMarineResponse } from '@infra/services/open-meteo/open-meteo-response.validator';

export class OpenMeteoMarineService implements IOpenMeteoMarineService {
    async obterPrevisao(latitude: number, longitude: number): Promise<OpenMeteoMarineResponseDTO> {
        return (await this.obterPrevisoes([{ latitude, longitude }]))[0];
    }

    async obterPrevisoes(points: ForecastCoordinate[]): Promise<OpenMeteoMarineResponseDTO[]> {
        if (!points.length) return [];
        const params = new URLSearchParams({
            latitude: points.map((point) => String(point.latitude)).join(','),
            longitude: points.map((point) => String(point.longitude)).join(','),
            hourly: 'wave_height,wave_direction,wave_period,swell_wave_height,swell_wave_direction,swell_wave_period,sea_surface_temperature',
            daily: 'wave_height_max,wave_direction_dominant,wave_period_max,swell_wave_height_max,swell_wave_direction_dominant,swell_wave_period_max',
            timezone: process.env.FORECAST_TIMEZONE || 'America/Sao_Paulo',
            cell_selection: 'sea',
            forecast_days: process.env.FORECAST_DAYS || '7',
        });
        const baseUrl = process.env.OPEN_METEO_MARINE_URL || 'https://marine-api.open-meteo.com/v1/marine';
        const body = await openMeteoRequest<OpenMeteoMarineResponseDTO | OpenMeteoMarineResponseDTO[]>(
            `${baseUrl}?${params.toString()}`,
        );
        const responses = Array.isArray(body) ? body : [body];
        if (responses.length !== points.length) throw new AppError('Quantidade de respostas marinhas divergente.', 502);
        responses.forEach(validateMarineResponse);
        return responses;
    }
}
