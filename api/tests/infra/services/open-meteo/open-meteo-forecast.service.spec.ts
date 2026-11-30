import { OpenMeteoForecastService } from '@infra/services/open-meteo/open-meteo-forecast.service';
import { OpenMeteoForecastResponseDTO } from '@domain/_services/open-meteo-forecast/open-meteo-forecast.service';

function payload(): OpenMeteoForecastResponseDTO {
    const hourly = {
        time: ['2026-11-28T06:00'], temperature_2m: [25], apparent_temperature: [26],
        precipitation_probability: [10], precipitation: [0], weather_code: [1], cloud_cover: [20],
        wind_speed_10m: [10], wind_direction_10m: [90], wind_gusts_10m: [15],
    };
    const daily = {
        time: ['2026-11-28'], weather_code: [1], temperature_2m_max: [28], temperature_2m_min: [20],
        precipitation_sum: [0], precipitation_probability_max: [10], sunrise: ['2026-11-28T06:00'],
        sunset: ['2026-11-28T18:00'], wind_speed_10m_max: [15], wind_gusts_10m_max: [20],
        wind_direction_10m_dominant: [90],
    };
    return { current: {}, hourly, daily } as OpenMeteoForecastResponseDTO;
}

function response(body: unknown, status = 200): Response {
    return { ok: status >= 200 && status < 300, status, json: jest.fn().mockResolvedValue(body) } as unknown as Response;
}

describe('OpenMeteoForecastService', () => {
    afterEach(() => {
        jest.restoreAllMocks();
        delete process.env.OPEN_METEO_RETRIES;
        delete process.env.OPEN_METEO_RETRY_DELAY_MS;
    });

    it('monta a requisição com os campos e parâmetros contratados', async () => {
        const fetchMock = jest.spyOn(global, 'fetch').mockResolvedValue(response(payload()));
        const service = new OpenMeteoForecastService();

        await service.obterPrevisao(-27.42776, -48.47231);

        const url = new URL(fetchMock.mock.calls[0][0] as string);
        expect(url.origin + url.pathname).toBe('https://api.open-meteo.com/v1/forecast');
        expect(url.searchParams.get('latitude')).toBe('-27.42776');
        expect(url.searchParams.get('longitude')).toBe('-48.47231');
        expect(url.searchParams.get('timezone')).toBe('America/Sao_Paulo');
        expect(url.searchParams.get('forecast_days')).toBe('7');
        expect(url.searchParams.get('current')).toContain('wind_gusts_10m');
        expect(url.searchParams.get('hourly')).toContain('precipitation_probability');
        expect(url.searchParams.get('daily')).toContain('sunset');
    });

    it('consulta várias coordenadas na mesma requisição e valida a quantidade de respostas', async () => {
        const fetchMock = jest.spyOn(global, 'fetch').mockResolvedValue(response([payload(), payload()]));
        const service = new OpenMeteoForecastService();

        const result = await service.obterPrevisoes([
            { latitude: -27.4, longitude: -48.4 },
            { latitude: -27.6, longitude: -48.5 },
        ]);

        expect(result).toHaveLength(2);
        expect(fetchMock).toHaveBeenCalledTimes(1);
        const url = new URL(fetchMock.mock.calls[0][0] as string);
        expect(url.searchParams.get('latitude')).toBe('-27.4,-27.6');
    });

    it('faz retry com backoff somente para falha temporária', async () => {
        process.env.OPEN_METEO_RETRIES = '2';
        process.env.OPEN_METEO_RETRY_DELAY_MS = '0';
        const fetchMock = jest.spyOn(global, 'fetch')
            .mockResolvedValueOnce(response({ error: true, reason: 'temporário' }, 500))
            .mockResolvedValueOnce(response(payload()));
        const service = new OpenMeteoForecastService();

        await expect(service.obterPrevisao(-27, -48)).resolves.toBeDefined();
        expect(fetchMock).toHaveBeenCalledTimes(2);
    });

    it('não repete erro definitivo de validação da API', async () => {
        process.env.OPEN_METEO_RETRIES = '3';
        const fetchMock = jest.spyOn(global, 'fetch').mockResolvedValue(response({ error: true, reason: 'Invalid coordinate' }, 400));
        const service = new OpenMeteoForecastService();

        await expect(service.obterPrevisao(-27, -48)).rejects.toMatchObject({ statusCode: 502, message: 'Invalid coordinate' });
        expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it('rejeita payload incompleto antes de permitir a atualização do snapshot', async () => {
        jest.spyOn(global, 'fetch').mockResolvedValue(response({ current: {}, hourly: { time: [] }, daily: {} }));
        const service = new OpenMeteoForecastService();

        await expect(service.obterPrevisao(-27, -48)).rejects.toMatchObject({ statusCode: 502 });
    });
});
