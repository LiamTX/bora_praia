import { agregarClima, agregarMar } from '@application/_shared/agregar-periodo';
import { avaliarPraia } from '@application/_shared/avaliar-praia';
import { resolverDataPrevisao } from '@application/_shared/data-local';
import { praiaResumo } from '@application/_shared/praia-resumo';
import { AppError } from '@application/error';
import { ConsultarCondicoesPraiaInput, ConsultarCondicoesPraiaResponseDTO, IConsultarCondicoesPraiaUseCase } from '@domain/_usecase/praias/consultar-condicoes-praia.usecase';
import { AvaliacaoPraiaDTO, FonteDadosDTO, ObjetivoDTO } from '@domain/_usecase/praias/condicoes-praia.dto';
import { IPraiaCatalogService } from '@domain/_services/praia-catalog/praia-catalog.service';
import { IClockService } from '@domain/_services/clock/clock.service';
import { OpenMeteoForecastResponseDTO } from '@domain/_services/open-meteo-forecast/open-meteo-forecast.service';
import { OpenMeteoMarineResponseDTO } from '@domain/_services/open-meteo-marine/open-meteo-marine.service';
import { IFindForecastLatestRepository } from '@domain/db/repositories/forecast-latest/find-forecast-latest.repository';

const EMPTY_WEATHER = { current: {}, hourly: { time: [], temperature_2m: [], apparent_temperature: [], precipitation_probability: [], precipitation: [], weather_code: [], cloud_cover: [], wind_speed_10m: [], wind_direction_10m: [], wind_gusts_10m: [] } } as OpenMeteoForecastResponseDTO;
const EMPTY_MARINE = { hourly: { time: [], wave_height: [], wave_direction: [], wave_period: [], swell_wave_height: [], swell_wave_direction: [], swell_wave_period: [], sea_surface_temperature: [] } } as OpenMeteoMarineResponseDTO;

function reduzirConfianca(avaliacao: AvaliacaoPraiaDTO): void {
    if (avaliacao.confianca === 'alta') avaliacao.confianca = 'media';
    else if (avaliacao.confianca === 'media') avaliacao.confianca = 'baixa';
}

export class ConsultarCondicoesPraiaUseCase implements IConsultarCondicoesPraiaUseCase {
    constructor(
        private readonly catalog: IPraiaCatalogService,
        private readonly findForecast: IFindForecastLatestRepository,
        private readonly clock: IClockService,
    ) {}

    async execute(input: ConsultarCondicoesPraiaInput): Promise<ConsultarCondicoesPraiaResponseDTO> {
        const praia = this.catalog.buscarPorSlug(input.slug);
        if (!praia || praia.visivelCatalogo === false) throw new AppError('Praia não encontrada.', 404);
        if (!praia.ativo || !praia.elegivelRecomendacao) throw new AppError('Este local ainda não está ativado para consulta automática de condições.', 422);
        const forecast = await this.findForecast.execute(praia.forecastPointId || praia.previsaoDe || praia.id);
        if (!forecast?.weatherPayload && !forecast?.marinePayload) throw new AppError('A previsão deste local ainda não foi atualizada pela rotina.', 503);

        const now = this.clock.now();
        const data = resolverDataPrevisao(input.data, now);
        const weather = forecast.weatherPayload ?? EMPTY_WEATHER;
        const marine = forecast.marinePayload ?? EMPTY_MARINE;
        const dates = new Set([...weather.hourly.time, ...marine.hourly.time].map((time) => time.slice(0, 10)));
        if (!dates.has(data)) throw new AppError('A data está fora do horizonte disponível no snapshot.', 422);
        const clima = agregarClima(weather, data, input.periodo, now);
        const mar = agregarMar(marine, data, input.periodo, now);
        if (Object.values(clima).every((value) => value === null) && Object.values(mar).every((value) => value === null)) {
            throw new AppError('Não há dados suficientes para o período solicitado.', 503);
        }

        const desatualizado = forecast.status !== 'fresh' || Boolean(forecast.expiresAt && new Date(forecast.expiresAt) < now);
        const avaliacoes = Object.fromEntries(
            (['relaxar', 'banho', 'surf', 'criancas'] as ObjetivoDTO[]).map((objetivo) => {
                const avaliacao = avaliarPraia(praia, objetivo, clima, mar);
                if (desatualizado) reduzirConfianca(avaliacao);
                return [objetivo, avaliacao];
            }),
        ) as ConsultarCondicoesPraiaResponseDTO['dados']['avaliacoes'];
        const fontes: FonteDadosDTO[] = [];
        if (forecast.weatherFetchedAt) fontes.push({ nome: 'open-meteo-forecast', consultadoEm: new Date(forecast.weatherFetchedAt).toISOString() });
        if (forecast.marineFetchedAt) fontes.push({ nome: 'open-meteo-marine', consultadoEm: new Date(forecast.marineFetchedAt).toISOString() });
        const atualizadoEm = fontes.length ? fontes.map((fonte) => fonte.consultadoEm).sort()[fontes.length - 1] : null;

        return {
            dados: {
                praia: praiaResumo(praia), data, periodo: input.periodo,
                status: desatualizado && forecast.status === 'fresh' ? 'stale' : forecast.status,
                geradoEm: forecast.generatedAt ? new Date(forecast.generatedAt).toISOString() : null,
                atualizadoEm, expiraEm: forecast.expiresAt ? new Date(forecast.expiresAt).toISOString() : null,
                clima, mar, avaliacoes, fontes,
            },
        };
    }
}
