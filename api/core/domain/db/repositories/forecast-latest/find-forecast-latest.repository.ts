import { IForecastLatest } from '@domain/db/entities/forecast-latest.entity';

export interface IFindForecastLatestRepository {
    execute(forecastPointId: string, queryRunner?: any): Promise<IForecastLatest | null>;
}
