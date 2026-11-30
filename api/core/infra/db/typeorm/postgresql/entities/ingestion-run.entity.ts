import { EntitySchema } from 'typeorm';
import { IIngestionRun } from '@domain/db/entities/ingestion-run.entity';

export const IngestionRunSchema = new EntitySchema<IIngestionRun>({
    name: 'IngestionRun',
    tableName: 'ingestion_runs',
    columns: {
        id: { type: 'uuid', primary: true },
        startedAt: { name: 'started_at', type: 'timestamptz' },
        finishedAt: { name: 'finished_at', type: 'timestamptz', nullable: true },
        status: { type: String, length: 16 },
        totalPoints: { name: 'total_points', type: 'int', default: 0 },
        successfulPoints: { name: 'successful_points', type: 'int', default: 0 },
        failedPoints: { name: 'failed_points', type: 'int', default: 0 },
        estimatedApiWeight: { name: 'estimated_api_weight', type: 'numeric', nullable: true, transformer: { from: (value: string | null) => value === null ? null : Number(value), to: (value: number | null) => value } },
        errorDetails: { name: 'error_details', type: 'jsonb', nullable: true },
        createdAt: { name: 'created_at', type: 'timestamptz', createDate: true },
    },
});
