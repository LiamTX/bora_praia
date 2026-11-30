import { AtualizarPrevisoesPraiasUseCase } from '@application/previsoes/atualizar-previsoes-praias.usecase';
import { IPraiaCatalogService } from '@domain/_services/praia-catalog/praia-catalog.service';
import { IClockService } from '@domain/_services/clock/clock.service';
import { IIdGeneratorService } from '@domain/_services/id-generator/id-generator.service';
import { IOpenMeteoForecastService } from '@domain/_services/open-meteo-forecast/open-meteo-forecast.service';
import { IOpenMeteoMarineService } from '@domain/_services/open-meteo-marine/open-meteo-marine.service';
import { IPraia } from '@domain/db/entities/praia.entity';
import { IForecastLatest } from '@domain/db/entities/forecast-latest.entity';
import { IFindForecastLatestRepository } from '@domain/db/repositories/forecast-latest/find-forecast-latest.repository';
import { ISaveForecastLatestRepository } from '@domain/db/repositories/forecast-latest/save-forecast-latest.repository';
import { ISaveIngestionRunRepository } from '@domain/db/repositories/ingestion-run/save-ingestion-run.repository';

const point = { id: 'principal', forecastPointId: 'principal', latitude: -27.4, longitude: -48.5 } as IPraia;
const oldWeather = { hourly: { time: ['antigo-clima'] } };
const oldMarine = { hourly: { time: ['antigo-mar'] } };
const newWeather = { hourly: { time: ['novo-clima'] } };
const newMarine = { hourly: { time: ['novo-mar'] } };

function setup(previous: IForecastLatest | null = null) {
    const catalog: jest.Mocked<IPraiaCatalogService> = {
        listar: jest.fn(), buscarPorSlug: jest.fn(), buscarPorId: jest.fn().mockReturnValue(point),
        listarAtivasParaRecomendacao: jest.fn().mockReturnValue([
            point,
            { ...point, id: 'segmento', forecastPointId: 'principal', previsaoDe: 'principal' },
        ]),
    };
    const weather: jest.Mocked<IOpenMeteoForecastService> = {
        obterPrevisao: jest.fn(), obterPrevisoes: jest.fn().mockResolvedValue([newWeather]),
    };
    const marine: jest.Mocked<IOpenMeteoMarineService> = {
        obterPrevisao: jest.fn(), obterPrevisoes: jest.fn().mockResolvedValue([newMarine]),
    };
    const findForecast: jest.Mocked<IFindForecastLatestRepository> = { execute: jest.fn().mockResolvedValue(previous) };
    const saveForecast: jest.Mocked<ISaveForecastLatestRepository> = { execute: jest.fn().mockImplementation((value) => Promise.resolve(value)) };
    const saveRun: jest.Mocked<ISaveIngestionRunRepository> = { execute: jest.fn().mockImplementation((value) => Promise.resolve(value)) };
    const clock: IClockService = { now: () => new Date('2026-11-28T15:00:00.000Z') };
    const ids: IIdGeneratorService = { generate: () => '6b4e9e64-49f2-4f19-a0af-c8b6e82c1900' };
    const useCase = new AtualizarPrevisoesPraiasUseCase(
        catalog, weather, marine, findForecast, saveForecast, saveRun, clock, ids,
        { batchSize: 10, concurrency: 2, forecastTtlMs: 7200000 },
    );
    return { useCase, weather, marine, saveForecast, saveRun };
}

describe('AtualizarPrevisoesPraiasUseCase', () => {
    it('deduplica forecastPointId, registra a execução e faz upsert do snapshot', async () => {
        const { useCase, weather, marine, saveForecast, saveRun } = setup();

        const run = await useCase.execute();

        expect(weather.obterPrevisoes).toHaveBeenCalledTimes(1);
        expect(marine.obterPrevisoes).toHaveBeenCalledTimes(1);
        expect(saveForecast.execute).toHaveBeenCalledTimes(1);
        expect(saveForecast.execute).toHaveBeenCalledWith(expect.objectContaining({
            forecastPointId: 'principal', weatherPayload: newWeather, marinePayload: newMarine, status: 'fresh',
        }));
        expect(saveRun.execute).toHaveBeenCalledTimes(2);
        expect(run).toEqual(expect.objectContaining({ status: 'success', totalPoints: 1, successfulPoints: 1, failedPoints: 0 }));
    });

    it('preserva o último snapshot da fonte que falhou e marca o ponto como parcial', async () => {
        const previous = {
            forecastPointId: 'principal', weatherPayload: oldWeather, marinePayload: oldMarine,
            weatherFetchedAt: new Date('2026-11-28T12:00:00Z'), marineFetchedAt: new Date('2026-11-28T12:00:00Z'),
            generatedAt: new Date('2026-11-28T12:00:00Z'), expiresAt: new Date('2026-11-28T14:00:00Z'),
            status: 'fresh', errorMessage: null,
        } as IForecastLatest;
        const { useCase, marine, saveForecast } = setup(previous);
        marine.obterPrevisoes.mockRejectedValue(new Error('marine indisponível'));

        const run = await useCase.execute();

        expect(saveForecast.execute).toHaveBeenCalledWith(expect.objectContaining({
            weatherPayload: newWeather, marinePayload: oldMarine, status: 'partial',
            marineFetchedAt: previous.marineFetchedAt,
        }));
        expect(run.status).toBe('partial');
        expect(run.errorDetails).toEqual([
            { forecastPointId: 'principal', service: 'marine', message: 'marine indisponível' },
        ]);
    });

    it('não descarta payloads válidos quando ambas as fontes falham', async () => {
        const previous = {
            forecastPointId: 'principal', weatherPayload: oldWeather, marinePayload: oldMarine,
            weatherFetchedAt: new Date('2026-11-28T12:00:00Z'), marineFetchedAt: new Date('2026-11-28T12:00:00Z'),
            generatedAt: new Date('2026-11-28T12:00:00Z'), expiresAt: new Date('2026-11-28T14:00:00Z'),
            status: 'fresh', errorMessage: null,
        } as IForecastLatest;
        const { useCase, weather, marine, saveForecast } = setup(previous);
        weather.obterPrevisoes.mockRejectedValue(new Error('clima indisponível'));
        marine.obterPrevisoes.mockRejectedValue(new Error('mar indisponível'));

        const run = await useCase.execute();

        expect(saveForecast.execute).toHaveBeenCalledWith(expect.objectContaining({
            weatherPayload: oldWeather, marinePayload: oldMarine, status: 'stale',
        }));
        expect(run.status).toBe('failed');
    });
});
