import { IIngestionRun } from '@domain/db/entities/ingestion-run.entity';

export interface IFindLatestIngestionRunRepository {
    execute(queryRunner?: any): Promise<IIngestionRun | null>;
}
