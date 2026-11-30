export type IngestionRunStatus = 'running' | 'success' | 'partial' | 'failed';

export interface IngestionPointError {
    forecastPointId: string;
    service: 'weather' | 'marine' | 'ingestion';
    message: string;
}

export interface IIngestionRun {
    id: string;
    startedAt: Date;
    finishedAt: Date | null;
    status: IngestionRunStatus;
    totalPoints: number;
    successfulPoints: number;
    failedPoints: number;
    estimatedApiWeight: number | null;
    errorDetails: IngestionPointError[] | null;
    createdAt?: Date;
}
