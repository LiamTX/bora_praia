import { EntitySchema } from 'typeorm';
import { IForecastLatest } from '@domain/db/entities/forecast-latest.entity';

export const ForecastLatestSchema = new EntitySchema<IForecastLatest>({
    name: 'ForecastLatest',
    tableName: 'forecast_latest',
    columns: {
        forecastPointId: { name: 'forecast_point_id', type: String, primary: true },
        weatherPayload: { name: 'weather_payload', type: 'jsonb', nullable: true },
        marinePayload: { name: 'marine_payload', type: 'jsonb', nullable: true },
        weatherFetchedAt: { name: 'weather_fetched_at', type: 'timestamptz', nullable: true },
        marineFetchedAt: { name: 'marine_fetched_at', type: 'timestamptz', nullable: true },
        generatedAt: { name: 'generated_at', type: 'timestamptz', nullable: true },
        expiresAt: { name: 'expires_at', type: 'timestamptz', nullable: true },
        status: { type: String, length: 16 },
        errorMessage: { name: 'error_message', type: 'text', nullable: true },
        createdAt: { name: 'created_at', type: 'timestamptz', createDate: true },
        updatedAt: { name: 'updated_at', type: 'timestamptz', updateDate: true },
    },
});
