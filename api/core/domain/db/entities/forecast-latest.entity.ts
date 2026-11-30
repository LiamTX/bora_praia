import { OpenMeteoForecastResponseDTO } from '@domain/_services/open-meteo-forecast/open-meteo-forecast.service';
import { OpenMeteoMarineResponseDTO } from '@domain/_services/open-meteo-marine/open-meteo-marine.service';

export type ForecastLatestStatus = 'fresh' | 'stale' | 'partial' | 'failed';

export interface IForecastLatest {
    forecastPointId: string;
    weatherPayload: OpenMeteoForecastResponseDTO | null;
    marinePayload: OpenMeteoMarineResponseDTO | null;
    weatherFetchedAt: Date | null;
    marineFetchedAt: Date | null;
    generatedAt: Date | null;
    expiresAt: Date | null;
    status: ForecastLatestStatus;
    errorMessage: string | null;
    createdAt?: Date;
    updatedAt?: Date;
}
