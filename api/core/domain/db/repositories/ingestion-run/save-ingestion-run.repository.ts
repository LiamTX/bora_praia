import { IIngestionRun } from '@domain/db/entities/ingestion-run.entity';

export interface ISaveIngestionRunRepository {
    execute(run: IIngestionRun, queryRunner?: any): Promise<IIngestionRun>;
}
