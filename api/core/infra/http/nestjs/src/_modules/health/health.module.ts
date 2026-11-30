import { Module } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { DATABASE } from '@nest/db/database.provider';
import { FindLatestIngestionRunRepository } from '@infra/db/typeorm/postgresql/repositories/ingestion-run/find-latest-ingestion-run.repository';
import { PraiaModule } from '@nest/_modules/praia/praia.module';
import { HealthController } from '@nest/_modules/health/health.controller';
import { HealthService } from '@nest/_modules/health/health.service';

@Module({
    imports: [PraiaModule],
    controllers: [HealthController],
    providers: [{
        provide: HealthService,
        useFactory: (dataSource: DataSource, findLatest: FindLatestIngestionRunRepository) => new HealthService(dataSource, findLatest),
        inject: [DATABASE, FindLatestIngestionRunRepository],
    }],
})
export class HealthModule {}
