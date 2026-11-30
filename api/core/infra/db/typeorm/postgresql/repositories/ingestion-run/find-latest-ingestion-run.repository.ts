import { Repository } from 'typeorm';
import { IFindLatestIngestionRunRepository } from '@domain/db/repositories/ingestion-run/find-latest-ingestion-run.repository';
import { IIngestionRun } from '@domain/db/entities/ingestion-run.entity';

export class FindLatestIngestionRunRepository implements IFindLatestIngestionRunRepository {
    constructor(private readonly repository: Repository<IIngestionRun>) {}

    async execute(): Promise<IIngestionRun | null> {
        return this.repository.findOne({ where: {}, order: { startedAt: 'DESC' } });
    }
}
