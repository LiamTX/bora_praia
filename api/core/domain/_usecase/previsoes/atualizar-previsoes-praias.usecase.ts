import { IIngestionRun } from '@domain/db/entities/ingestion-run.entity';

export interface AtualizarPrevisoesConfig {
    batchSize: number;
    concurrency: number;
    forecastTtlMs: number;
}

export interface IAtualizarPrevisoesPraiasUseCase {
    execute(): Promise<IIngestionRun>;
}
