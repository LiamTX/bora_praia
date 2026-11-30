import { Repository } from 'typeorm';
import { ISaveIngestionRunRepository } from '@domain/db/repositories/ingestion-run/save-ingestion-run.repository';
import { IIngestionRun } from '@domain/db/entities/ingestion-run.entity';
import { IngestionRunSchema } from '@typeorm/entities/ingestion-run.entity';

export class SaveIngestionRunRepository implements ISaveIngestionRunRepository {
    constructor(private readonly repository: Repository<IIngestionRun>) {}

    async execute(run: IIngestionRun, queryRunner?: any): Promise<IIngestionRun> {
        const repository = queryRunner ? queryRunner.manager.getRepository(IngestionRunSchema) : this.repository;
        return repository.save(run);
    }
}
