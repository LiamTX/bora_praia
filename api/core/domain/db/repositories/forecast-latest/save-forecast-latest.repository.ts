import { IForecastLatest } from '@domain/db/entities/forecast-latest.entity';

export interface ISaveForecastLatestRepository {
    execute(forecast: IForecastLatest, queryRunner?: any): Promise<IForecastLatest>;
}
