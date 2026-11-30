import { Module } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { ListarPraiasUseCase } from '@application/praias/listar-praias.usecase';
import { ConsultarPraiaUseCase } from '@application/praias/consultar-praia.usecase';
import { ConsultarCondicoesPraiaUseCase } from '@application/praias/consultar-condicoes-praia.usecase';
import { ConsultarPrevisaoPraiaUseCase } from '@application/praias/consultar-previsao-praia.usecase';
import { ObterRecomendacoesUseCase } from '@application/recomendacoes/obter-recomendacoes.usecase';
import { AtualizarPrevisoesPraiasUseCase } from '@application/previsoes/atualizar-previsoes-praias.usecase';
import { PraiaCatalogService } from '@infra/services/praia-catalog/praia-catalog.service';
import { OpenMeteoForecastService } from '@infra/services/open-meteo/open-meteo-forecast.service';
import { OpenMeteoMarineService } from '@infra/services/open-meteo/open-meteo-marine.service';
import { SystemClockService } from '@infra/services/clock/system-clock.service';
import { RandomIdGeneratorService } from '@infra/services/id-generator/random-id-generator.service';
import { DatabaseIngestionLockService } from '@infra/services/ingestion-lock/database-ingestion-lock.service';
import { FindForecastLatestRepository } from '@infra/db/typeorm/postgresql/repositories/forecast-latest/find-forecast-latest.repository';
import { SaveForecastLatestRepository } from '@infra/db/typeorm/postgresql/repositories/forecast-latest/save-forecast-latest.repository';
import { SaveIngestionRunRepository } from '@infra/db/typeorm/postgresql/repositories/ingestion-run/save-ingestion-run.repository';
import { FindLatestIngestionRunRepository } from '@infra/db/typeorm/postgresql/repositories/ingestion-run/find-latest-ingestion-run.repository';
import { ForecastLatestSchema } from '@typeorm/entities/forecast-latest.entity';
import { IngestionRunSchema } from '@typeorm/entities/ingestion-run.entity';
import { IForecastLatest } from '@domain/db/entities/forecast-latest.entity';
import { IIngestionRun } from '@domain/db/entities/ingestion-run.entity';
import { PraiaController } from '@nest/_modules/praia/praia.controller';
import { PraiaService } from '@nest/_modules/praia/praia.service';
import { PraiaSchedule } from '@nest/_modules/praia/praia.schedule';
import { RepositoryProxyModule } from '@nest/proxy/repository.proxy.module';
import { DATABASE } from '@nest/db/database.provider';
import { DatabaseModule } from '@nest/db/database.module';

function integerEnv(name: string, fallback: number): number {
    const value = Number(process.env[name]);
    return Number.isInteger(value) && value > 0 ? value : fallback;
}

@Module({
    imports: [DatabaseModule, RepositoryProxyModule.register([
        { provide: RepositoryProxyModule.FORECAST_LATEST_REPOSITORY, schema: ForecastLatestSchema },
        { provide: RepositoryProxyModule.INGESTION_RUN_REPOSITORY, schema: IngestionRunSchema },
    ])],
    controllers: [PraiaController],
    providers: [
        { provide: PraiaCatalogService, useFactory: () => new PraiaCatalogService() },
        { provide: OpenMeteoForecastService, useFactory: () => new OpenMeteoForecastService() },
        { provide: OpenMeteoMarineService, useFactory: () => new OpenMeteoMarineService() },
        { provide: SystemClockService, useFactory: () => new SystemClockService() },
        { provide: RandomIdGeneratorService, useFactory: () => new RandomIdGeneratorService() },
        { provide: DatabaseIngestionLockService, useFactory: (dataSource: DataSource) => new DatabaseIngestionLockService(dataSource), inject: [DATABASE] },
        { provide: FindForecastLatestRepository, useFactory: (repository: Repository<IForecastLatest>) => new FindForecastLatestRepository(repository), inject: [RepositoryProxyModule.FORECAST_LATEST_REPOSITORY] },
        { provide: SaveForecastLatestRepository, useFactory: (repository: Repository<IForecastLatest>) => new SaveForecastLatestRepository(repository), inject: [RepositoryProxyModule.FORECAST_LATEST_REPOSITORY] },
        { provide: SaveIngestionRunRepository, useFactory: (repository: Repository<IIngestionRun>) => new SaveIngestionRunRepository(repository), inject: [RepositoryProxyModule.INGESTION_RUN_REPOSITORY] },
        { provide: FindLatestIngestionRunRepository, useFactory: (repository: Repository<IIngestionRun>) => new FindLatestIngestionRunRepository(repository), inject: [RepositoryProxyModule.INGESTION_RUN_REPOSITORY] },
        { provide: ListarPraiasUseCase, useFactory: (catalog: PraiaCatalogService) => new ListarPraiasUseCase(catalog), inject: [PraiaCatalogService] },
        { provide: ConsultarPraiaUseCase, useFactory: (catalog: PraiaCatalogService) => new ConsultarPraiaUseCase(catalog), inject: [PraiaCatalogService] },
        { provide: ConsultarCondicoesPraiaUseCase, useFactory: (catalog: PraiaCatalogService, find: FindForecastLatestRepository, clock: SystemClockService) => new ConsultarCondicoesPraiaUseCase(catalog, find, clock), inject: [PraiaCatalogService, FindForecastLatestRepository, SystemClockService] },
        { provide: ConsultarPrevisaoPraiaUseCase, useFactory: (catalog: PraiaCatalogService, find: FindForecastLatestRepository, clock: SystemClockService) => new ConsultarPrevisaoPraiaUseCase(catalog, find, clock), inject: [PraiaCatalogService, FindForecastLatestRepository, SystemClockService] },
        {
            provide: AtualizarPrevisoesPraiasUseCase,
            useFactory: (catalog: PraiaCatalogService, weather: OpenMeteoForecastService, marine: OpenMeteoMarineService, find: FindForecastLatestRepository, save: SaveForecastLatestRepository, saveRun: SaveIngestionRunRepository, clock: SystemClockService, ids: RandomIdGeneratorService) =>
                new AtualizarPrevisoesPraiasUseCase(catalog, weather, marine, find, save, saveRun, clock, ids, {
                    batchSize: integerEnv('OPEN_METEO_BATCH_SIZE', 10),
                    concurrency: integerEnv('OPEN_METEO_CONCURRENCY', 2),
                    forecastTtlMs: integerEnv('FORECAST_TTL_MS', 7200000),
                }),
            inject: [PraiaCatalogService, OpenMeteoForecastService, OpenMeteoMarineService, FindForecastLatestRepository, SaveForecastLatestRepository, SaveIngestionRunRepository, SystemClockService, RandomIdGeneratorService],
        },
        { provide: ObterRecomendacoesUseCase, useFactory: (catalog: PraiaCatalogService, condicoes: ConsultarCondicoesPraiaUseCase, clock: SystemClockService) => new ObterRecomendacoesUseCase(catalog, condicoes, clock), inject: [PraiaCatalogService, ConsultarCondicoesPraiaUseCase, SystemClockService] },
        {
            provide: PraiaService,
            useFactory: (listar: ListarPraiasUseCase, consultar: ConsultarPraiaUseCase, condicoes: ConsultarCondicoesPraiaUseCase, previsao: ConsultarPrevisaoPraiaUseCase, recomendacoes: ObterRecomendacoesUseCase) => new PraiaService(listar, consultar, condicoes, previsao, recomendacoes),
            inject: [ListarPraiasUseCase, ConsultarPraiaUseCase, ConsultarCondicoesPraiaUseCase, ConsultarPrevisaoPraiaUseCase, ObterRecomendacoesUseCase],
        },
        { provide: PraiaSchedule, useFactory: (update: AtualizarPrevisoesPraiasUseCase, lock: DatabaseIngestionLockService) => new PraiaSchedule(update, lock), inject: [AtualizarPrevisoesPraiasUseCase, DatabaseIngestionLockService] },
    ],
    exports: [DatabaseModule, FindLatestIngestionRunRepository],
})
export class PraiaModule {}
