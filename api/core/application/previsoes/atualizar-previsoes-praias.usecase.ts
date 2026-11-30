import { AtualizarPrevisoesConfig, IAtualizarPrevisoesPraiasUseCase } from '@domain/_usecase/previsoes/atualizar-previsoes-praias.usecase';
import { IPraiaCatalogService } from '@domain/_services/praia-catalog/praia-catalog.service';
import { IClockService } from '@domain/_services/clock/clock.service';
import { IIdGeneratorService } from '@domain/_services/id-generator/id-generator.service';
import { IOpenMeteoForecastService } from '@domain/_services/open-meteo-forecast/open-meteo-forecast.service';
import { IOpenMeteoMarineService } from '@domain/_services/open-meteo-marine/open-meteo-marine.service';
import { IPraia } from '@domain/db/entities/praia.entity';
import { IForecastLatest } from '@domain/db/entities/forecast-latest.entity';
import { IIngestionRun, IngestionPointError } from '@domain/db/entities/ingestion-run.entity';
import { IFindForecastLatestRepository } from '@domain/db/repositories/forecast-latest/find-forecast-latest.repository';
import { ISaveForecastLatestRepository } from '@domain/db/repositories/forecast-latest/save-forecast-latest.repository';
import { ISaveIngestionRunRepository } from '@domain/db/repositories/ingestion-run/save-ingestion-run.repository';

async function mapConcurrent<T, R>(items: T[], concurrency: number, mapper: (item: T) => Promise<R>): Promise<R[]> {
    const results = new Array<R>(items.length);
    let next = 0;
    const workers = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
        while (next < items.length) {
            const index = next++;
            results[index] = await mapper(items[index]);
        }
    });
    await Promise.all(workers);
    return results;
}

export class AtualizarPrevisoesPraiasUseCase implements IAtualizarPrevisoesPraiasUseCase {
    constructor(
        private readonly catalog: IPraiaCatalogService,
        private readonly weatherService: IOpenMeteoForecastService,
        private readonly marineService: IOpenMeteoMarineService,
        private readonly findForecast: IFindForecastLatestRepository,
        private readonly saveForecast: ISaveForecastLatestRepository,
        private readonly saveRun: ISaveIngestionRunRepository,
        private readonly clock: IClockService,
        private readonly idGenerator: IIdGeneratorService,
        private readonly config: AtualizarPrevisoesConfig,
    ) {}

    async execute(): Promise<IIngestionRun> {
        const points = this.activePoints();
        const run: IIngestionRun = {
            id: this.idGenerator.generate(),
            startedAt: this.clock.now(),
            finishedAt: null,
            status: 'running',
            totalPoints: points.length,
            successfulPoints: 0,
            failedPoints: 0,
            estimatedApiWeight: points.length * 2,
            errorDetails: [],
        };
        await this.saveRun.execute(run);

        try {
            const batches: IPraia[][] = [];
            for (let index = 0; index < points.length; index += this.config.batchSize) {
                batches.push(points.slice(index, index + this.config.batchSize));
            }
            const results = await mapConcurrent(batches, this.config.concurrency, (batch) => this.updateBatch(batch));
            run.successfulPoints = results.reduce((total, result) => total + result.successful, 0);
            run.failedPoints = run.totalPoints - run.successfulPoints;
            const updatedPoints = results.reduce((total, result) => total + result.updated, 0);
            run.errorDetails = results.flatMap((result) => result.errors);
            run.status = run.failedPoints === 0 ? 'success' : updatedPoints > 0 ? 'partial' : 'failed';
            return await this.finish(run);
        } catch (error) {
            run.status = 'failed';
            run.failedPoints = run.totalPoints;
            run.errorDetails = [{ forecastPointId: '*', service: 'ingestion', message: error instanceof Error ? error.message : 'Falha desconhecida.' }];
            await this.finish(run);
            throw error;
        }
    }

    private activePoints(): IPraia[] {
        const points = new Map<string, IPraia>();
        for (const praia of this.catalog.listarAtivasParaRecomendacao()) {
            const pointId = praia.forecastPointId || praia.previsaoDe || praia.id;
            if (points.has(pointId)) continue;
            const point = praia.previsaoDe ? this.catalog.buscarPorId(praia.previsaoDe) : praia;
            if (point && point.latitude !== null && point.longitude !== null) points.set(pointId, point);
        }
        return [...points.values()];
    }

    private async updateBatch(batch: IPraia[]): Promise<{ successful: number; updated: number; errors: IngestionPointError[] }> {
        const coordinates = batch.map((point) => ({ latitude: point.latitude, longitude: point.longitude }));
        const [weatherResult, marineResult] = await Promise.allSettled([
            this.weatherService.obterPrevisoes(coordinates),
            this.marineService.obterPrevisoes(coordinates),
        ]);
        let successful = 0;
        let updated = 0;
        const errors: IngestionPointError[] = [];

        for (let index = 0; index < batch.length; index++) {
            const point = batch[index];
            const pointId = point.forecastPointId || point.id;
            const previous = await this.findForecast.execute(pointId);
            const weather = weatherResult.status === 'fulfilled' ? weatherResult.value[index] : null;
            const marine = marineResult.status === 'fulfilled' ? marineResult.value[index] : null;
            const now = this.clock.now();
            const pointErrors: IngestionPointError[] = [];
            if (!weather) pointErrors.push({ forecastPointId: pointId, service: 'weather', message: weatherResult.status === 'rejected' ? weatherResult.reason?.message : 'Resposta de clima ausente.' });
            if (!marine) pointErrors.push({ forecastPointId: pointId, service: 'marine', message: marineResult.status === 'rejected' ? marineResult.reason?.message : 'Resposta marinha ausente.' });
            const hasPrevious = Boolean(previous?.weatherPayload || previous?.marinePayload);
            const forecast: IForecastLatest = {
                forecastPointId: pointId,
                weatherPayload: weather ?? previous?.weatherPayload ?? null,
                marinePayload: marine ?? previous?.marinePayload ?? null,
                weatherFetchedAt: weather ? now : previous?.weatherFetchedAt ?? null,
                marineFetchedAt: marine ? now : previous?.marineFetchedAt ?? null,
                generatedAt: weather || marine ? now : previous?.generatedAt ?? null,
                expiresAt: weather || marine ? new Date(now.getTime() + this.config.forecastTtlMs) : previous?.expiresAt ?? null,
                status: weather && marine ? 'fresh' : weather || marine ? 'partial' : hasPrevious ? 'stale' : 'failed',
                errorMessage: pointErrors.map((error) => `${error.service}: ${error.message}`).join('; ') || null,
            };
            await this.saveForecast.execute(forecast);
            errors.push(...pointErrors);
            if (weather && marine) successful++;
            if (weather || marine) updated++;
        }
        return { successful, updated, errors };
    }

    private async finish(run: IIngestionRun): Promise<IIngestionRun> {
        run.finishedAt = this.clock.now();
        return this.saveRun.execute(run);
    }
}
