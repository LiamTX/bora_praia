import { Repository } from 'typeorm';
import { IFindForecastLatestRepository } from '@domain/db/repositories/forecast-latest/find-forecast-latest.repository';
import { IForecastLatest } from '@domain/db/entities/forecast-latest.entity';
import { ForecastLatestSchema } from '@typeorm/entities/forecast-latest.entity';

export class FindForecastLatestRepository implements IFindForecastLatestRepository {
    constructor(private readonly repository: Repository<IForecastLatest>) {}

    async execute(forecastPointId: string, queryRunner?: any): Promise<IForecastLatest | null> {
        const repository = queryRunner ? queryRunner.manager.getRepository(ForecastLatestSchema) : this.repository;
        return repository.findOne({ where: { forecastPointId } });
    }
}
