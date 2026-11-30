import { ConsultarPrevisaoPraiaUseCase } from '@application/praias/consultar-previsao-praia.usecase';
import { IPraiaCatalogService } from '@domain/_services/praia-catalog/praia-catalog.service';
import { IClockService } from '@domain/_services/clock/clock.service';
import { IPraia } from '@domain/db/entities/praia.entity';
import { IFindForecastLatestRepository } from '@domain/db/repositories/forecast-latest/find-forecast-latest.repository';

const dates = ['2026-11-28', '2026-11-29', '2026-11-30'];
const times = dates.flatMap((date) => [`${date}T06:00`, `${date}T12:00`, `${date}T18:00`]);
const numbers = times.map((_, index) => index + 1);
const praia = { id: 'canasvieiras', forecastPointId: 'canasvieiras', slug: 'canasvieiras', nome: 'Canasvieiras', regiao: 'Norte', latitude: -27.4, longitude: -48.4, ativo: true, elegivelRecomendacao: true } as IPraia;
const weather = {
    current: {}, daily: { time: dates, sunrise: dates.map((date) => `${date}T06:00`), sunset: dates.map((date) => `${date}T18:00`) },
    hourly: {
        time: times, temperature_2m: numbers, apparent_temperature: numbers, precipitation_probability: numbers,
        precipitation: numbers, weather_code: numbers, cloud_cover: numbers, wind_speed_10m: numbers,
        wind_direction_10m: numbers, wind_gusts_10m: numbers,
    },
};
const marine = {
    hourly: {
        time: times, wave_height: numbers, wave_direction: numbers, wave_period: numbers,
        swell_wave_height: numbers, swell_wave_direction: numbers, swell_wave_period: numbers,
        sea_surface_temperature: numbers,
    },
};

describe('ConsultarPrevisaoPraiaUseCase', () => {
    const catalog: jest.Mocked<IPraiaCatalogService> = {
        listar: jest.fn(), buscarPorSlug: jest.fn().mockReturnValue(praia), buscarPorId: jest.fn(), listarAtivasParaRecomendacao: jest.fn(),
    };
    const repository: jest.Mocked<IFindForecastLatestRepository> = {
        execute: jest.fn().mockResolvedValue({
            forecastPointId: 'canasvieiras', weatherPayload: weather, marinePayload: marine,
            weatherFetchedAt: new Date('2026-11-28T12:00:00Z'), marineFetchedAt: new Date('2026-11-28T12:00:00Z'),
            generatedAt: new Date('2026-11-28T12:00:00Z'), expiresAt: new Date('2026-11-28T14:00:00Z'),
            status: 'fresh', errorMessage: null,
        }),
    };
    const clock: IClockService = { now: () => new Date('2026-11-28T13:00:00Z') };

    it('retorna hoje, amanhã e depois de amanhã do mesmo snapshot', async () => {
        const useCase = new ConsultarPrevisaoPraiaUseCase(catalog, repository, clock);
        const result = await useCase.execute({ slug: 'canasvieiras', dias: 3 });

        expect(result.dados.dias.map((day) => day.data)).toEqual(dates);
        expect(result.dados.dias[0].periodos.manha.clima.temperaturaMediaC).toBe(1);
        expect(result.dados.dias[1].periodos.tarde.clima.temperaturaMediaC).toBe(5);
        expect(result.dados.geradoEm).toBe('2026-11-28T12:00:00.000Z');
    });

    it('detalha todos os horários de uma data sem misturar outros dias', async () => {
        const useCase = new ConsultarPrevisaoPraiaUseCase(catalog, repository, clock);
        const result = await useCase.execute({ slug: 'canasvieiras', data: '2026-11-29' });

        expect(result.dados.data).toBe('2026-11-29');
        expect(result.dados.horarios.map((hour) => hour.horario)).toEqual(times.slice(3, 6));
        expect(result.dados.horarios[0].clima.temperaturaMediaC).toBe(4);
    });

    it('rejeita parâmetros conflitantes e data fora do snapshot', async () => {
        const useCase = new ConsultarPrevisaoPraiaUseCase(catalog, repository, clock);
        await expect(useCase.execute({ slug: 'canasvieiras', data: dates[0], dias: 7 })).rejects.toMatchObject({ statusCode: 400 });
        await expect(useCase.execute({ slug: 'canasvieiras', data: '2026-12-01' })).rejects.toMatchObject({ statusCode: 422 });
    });
});
