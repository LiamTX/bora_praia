import { agregarClima, agregarMar } from '@application/_shared/agregar-periodo';
import { praiaResumo } from '@application/_shared/praia-resumo';
import { AppError } from '@application/error';
import {
    ConsultarPrevisaoPraiaInput,
    ConsultarPrevisaoPraiaResponseDTO,
    IConsultarPrevisaoPraiaUseCase,
    PrevisaoPraiaDTO,
} from '@domain/_usecase/praias/consultar-previsao-praia.usecase';
import { FonteDadosDTO } from '@domain/_usecase/praias/condicoes-praia.dto';
import { IPraiaCatalogService } from '@domain/_services/praia-catalog/praia-catalog.service';
import { IClockService } from '@domain/_services/clock/clock.service';
import { OpenMeteoMarineResponseDTO } from '@domain/_services/open-meteo-marine/open-meteo-marine.service';
import { IFindForecastLatestRepository } from '@domain/db/repositories/forecast-latest/find-forecast-latest.repository';

const EMPTY_MARINE = { hourly: { time: [], wave_height: [], wave_direction: [], wave_period: [], swell_wave_height: [], swell_wave_direction: [], swell_wave_period: [], sea_surface_temperature: [] } } as OpenMeteoMarineResponseDTO;

export class ConsultarPrevisaoPraiaUseCase implements IConsultarPrevisaoPraiaUseCase {
    constructor(
        private readonly catalog: IPraiaCatalogService,
        private readonly findForecast: IFindForecastLatestRepository,
        private readonly clock: IClockService,
    ) {}

    async execute(input: ConsultarPrevisaoPraiaInput): Promise<ConsultarPrevisaoPraiaResponseDTO> {
        if (input.data && input.dias !== undefined) throw new AppError('Informe data ou dias, não ambos.', 400);
        if (input.dias !== undefined && (!Number.isInteger(input.dias) || input.dias < 1 || input.dias > 7)) {
            throw new AppError('O parâmetro dias deve ser um inteiro entre 1 e 7.', 400);
        }
        const praia = this.catalog.buscarPorSlug(input.slug);
        if (!praia || praia.visivelCatalogo === false) throw new AppError('Praia não encontrada.', 404);
        if (!praia.ativo || !praia.elegivelRecomendacao) throw new AppError('Este local ainda não está ativado para previsão automática.', 422);
        const forecast = await this.findForecast.execute(praia.forecastPointId || praia.previsaoDe || praia.id);
        if (!forecast?.weatherPayload) throw new AppError('A previsão deste local ainda não foi atualizada pela rotina.', 503);

        const weather = forecast.weatherPayload;
        const marine = forecast.marinePayload ?? EMPTY_MARINE;
        const now = this.clock.now();
        const availableDates = [...new Set(weather.hourly.time.map((time) => time.slice(0, 10)))].sort();
        const generatedAt = forecast.generatedAt ? new Date(forecast.generatedAt).toISOString() : null;
        const expiresAt = forecast.expiresAt ? new Date(forecast.expiresAt).toISOString() : null;
        const fontes: FonteDadosDTO[] = [];
        if (forecast.weatherFetchedAt) fontes.push({ nome: 'open-meteo-forecast', consultadoEm: new Date(forecast.weatherFetchedAt).toISOString() });
        if (forecast.marineFetchedAt) fontes.push({ nome: 'open-meteo-marine', consultadoEm: new Date(forecast.marineFetchedAt).toISOString() });
        const base: PrevisaoPraiaDTO = {
            praia: praiaResumo(praia),
            status: forecast.expiresAt && new Date(forecast.expiresAt) < now && forecast.status === 'fresh' ? 'stale' : forecast.status,
            geradoEm: generatedAt,
            atualizadoEm: fontes.length ? fontes.map((fonte) => fonte.consultadoEm).sort()[fontes.length - 1] : null,
            expiraEm: expiresAt,
            fontes,
        };

        if (input.data) {
            if (!availableDates.includes(input.data)) throw new AppError('A data está fora do horizonte disponível no snapshot.', 422);
            const horarios = weather.hourly.time.filter((time) => time.startsWith(input.data)).map((horario) => ({
                horario,
                clima: agregarClima(weather, input.data, 'agora', now, horario),
                mar: agregarMar(marine, input.data, 'agora', now, horario),
            }));
            return { dados: { ...base, data: input.data, horarios } };
        }

        const dias = availableDates.slice(0, input.dias ?? 7).map((data) => {
            const periodos = {} as Record<'manha' | 'tarde' | 'dia', { clima: ReturnType<typeof agregarClima>; mar: ReturnType<typeof agregarMar> }>;
            for (const periodo of ['manha', 'tarde', 'dia'] as Array<'manha' | 'tarde' | 'dia'>) {
                periodos[periodo] = { clima: agregarClima(weather, data, periodo, now), mar: agregarMar(marine, data, periodo, now) };
            }
            const dailyIndex = weather.daily.time.indexOf(data);
            return {
                data,
                nascerSol: weather.daily.sunrise[dailyIndex] ?? null,
                porDoSol: weather.daily.sunset[dailyIndex] ?? null,
                periodos,
            };
        });
        return { dados: { ...base, dias } };
    }
}
