import { Repository } from 'typeorm';
import { ISaveForecastLatestRepository } from '@domain/db/repositories/forecast-latest/save-forecast-latest.repository';
import { IForecastLatest } from '@domain/db/entities/forecast-latest.entity';
import { ForecastLatestSchema } from '@typeorm/entities/forecast-latest.entity';

export class SaveForecastLatestRepository implements ISaveForecastLatestRepository {
    constructor(private readonly repository: Repository<IForecastLatest>) {}

    async execute(forecast: IForecastLatest, queryRunner?: any): Promise<IForecastLatest> {
        const repository = queryRunner ? queryRunner.manager.getRepository(ForecastLatestSchema) : this.repository;
        return repository.save(forecast);
    }
}
