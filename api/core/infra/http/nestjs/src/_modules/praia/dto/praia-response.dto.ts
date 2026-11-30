import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ApiErrorDataDto {
    @ApiProperty({ nullable: true }) data: unknown;
    @ApiProperty({ example: 400 }) statusCode: number;
    @ApiProperty({ example: 'Parâmetro inválido.' }) message: string;
}

export class PraiaResumoDto {
    @ApiProperty() id: string;
    @ApiProperty() slug: string;
    @ApiProperty() nome: string;
    @ApiProperty() regiao: string;
    @ApiProperty() latitude: number;
    @ApiProperty() longitude: number;
}

export class CaracteristicasPraiaDto {
    @ApiProperty() indicadaParaBanho: boolean;
    @ApiProperty() indicadaParaSurf: boolean;
    @ApiProperty() possuiTrechosProtegidos: boolean;
    @ApiProperty({ type: [String] }) observacoes: string[];
}

export class PraiaDetalheDto extends PraiaResumoDto {
    @ApiProperty({ type: CaracteristicasPraiaDto }) caracteristicas: CaracteristicasPraiaDto;
}

export class AlertaDto {
    @ApiProperty() codigo: string;
    @ApiProperty() mensagem: string;
    @ApiProperty({ enum: ['informativa', 'atencao', 'critica'] }) severidade: string;
    @ApiProperty({ nullable: true }) fonte: string | null;
    @ApiProperty({ nullable: true }) atualizadoEm: string | null;
}

export class InterpretacaoMetricaDto {
    @ApiProperty() nivel: string;
    @ApiProperty() rotulo: string;
    @ApiProperty({ type: [String] }) escala: string[];
    @ApiProperty() indiceAtual: number;
    @ApiProperty() impacto: string;
}

export class MetricasAvaliacaoDto {
    @ApiProperty({ type: InterpretacaoMetricaDto, nullable: true }) vento: InterpretacaoMetricaDto | null;
    @ApiProperty({ type: InterpretacaoMetricaDto, nullable: true }) ondas: InterpretacaoMetricaDto | null;
    @ApiProperty({ type: InterpretacaoMetricaDto, nullable: true }) chuva: InterpretacaoMetricaDto | null;
}

export class AvaliacaoPraiaDto {
    @ApiProperty() nota: number;
    @ApiProperty({ enum: ['muito_favoravel', 'favoravel', 'moderada', 'pouco_favoravel', 'desfavoravel'] }) situacao: string;
    @ApiProperty({ type: [String] }) motivos: string[];
    @ApiProperty({ type: [AlertaDto] }) alertas: AlertaDto[];
    @ApiProperty({ enum: ['alta', 'media', 'baixa'] }) confianca: string;
    @ApiProperty({ type: MetricasAvaliacaoDto }) metricas: MetricasAvaliacaoDto;
}

export class ClimaPeriodoDto {
    @ApiProperty({ nullable: true }) temperaturaMediaC: number | null;
    @ApiProperty({ nullable: true }) sensacaoTermicaMediaC: number | null;
    @ApiProperty({ nullable: true }) probabilidadeChuvaMaximaPct: number | null;
    @ApiProperty({ nullable: true }) precipitacaoTotalMm: number | null;
    @ApiProperty({ nullable: true }) velocidadeVentoMediaKmH: number | null;
    @ApiProperty({ nullable: true }) velocidadeRajadaMaximaKmH: number | null;
    @ApiProperty({ nullable: true }) direcaoVentoPredominanteGraus: number | null;
    @ApiProperty({ nullable: true }) codigoTempo: number | null;
}

export class MarPeriodoDto {
    @ApiProperty({ nullable: true }) alturaOndaMediaM: number | null;
    @ApiProperty({ nullable: true }) alturaOndaMaximaM: number | null;
    @ApiProperty({ nullable: true }) direcaoOndaPredominanteGraus: number | null;
    @ApiProperty({ nullable: true }) periodoOndaMaximoS: number | null;
    @ApiProperty({ nullable: true }) alturaSwellMaximaM: number | null;
    @ApiProperty({ nullable: true }) direcaoSwellPredominanteGraus: number | null;
    @ApiProperty({ nullable: true }) periodoSwellMaximoS: number | null;
    @ApiProperty({ nullable: true }) temperaturaSuperficieAguaMediaC: number | null;
}

export class FonteDadosDto {
    @ApiProperty({ enum: ['open-meteo-forecast', 'open-meteo-marine'] }) nome: string;
    @ApiProperty() consultadoEm: string;
}

export class CondicoesPraiaDto {
    @ApiProperty({ type: PraiaResumoDto }) praia: PraiaResumoDto;
    @ApiProperty({ example: '2026-11-28' }) data: string;
    @ApiProperty({ enum: ['agora', 'manha', 'tarde', 'dia'] }) periodo: string;
    @ApiProperty({ enum: ['fresh', 'stale', 'partial', 'failed'] }) status: string;
    @ApiProperty({ nullable: true }) geradoEm: string | null;
    @ApiProperty({ nullable: true }) atualizadoEm: string | null;
    @ApiProperty({ nullable: true }) expiraEm: string | null;
    @ApiProperty({ type: ClimaPeriodoDto }) clima: ClimaPeriodoDto;
    @ApiProperty({ type: MarPeriodoDto }) mar: MarPeriodoDto;
    @ApiProperty({ type: 'object', additionalProperties: { $ref: '#/components/schemas/AvaliacaoPraiaDto' } }) avaliacoes: Record<string, AvaliacaoPraiaDto>;
    @ApiProperty({ type: [FonteDadosDto] }) fontes: FonteDadosDto[];
}

export class RecomendacaoPraiaDto {
    @ApiProperty() posicao: number;
    @ApiProperty({ type: PraiaResumoDto }) praia: PraiaResumoDto;
    @ApiProperty() nota: number;
    @ApiProperty() situacao: string;
    @ApiProperty({ type: [String] }) motivos: string[];
    @ApiProperty({ type: [AlertaDto] }) alertas: AlertaDto[];
    @ApiProperty() confianca: string;
    @ApiProperty({ type: MetricasAvaliacaoDto }) metricas: MetricasAvaliacaoDto;
    @ApiProperty({ type: ClimaPeriodoDto }) clima: ClimaPeriodoDto;
    @ApiProperty({ type: MarPeriodoDto }) mar: MarPeriodoDto;
}

export class RecomendacoesDto {
    @ApiProperty({ enum: ['relaxar', 'banho', 'surf', 'criancas'] }) objetivo: string;
    @ApiProperty() data: string;
    @ApiProperty({ enum: ['agora', 'manha', 'tarde', 'dia'] }) periodo: string;
    @ApiProperty() geradoEm: string;
    @ApiProperty({ type: [RecomendacaoPraiaDto] }) recomendacoes: RecomendacaoPraiaDto[];
    @ApiProperty({ type: [FonteDadosDto] }) fontes: FonteDadosDto[];
}

export class PrevisaoPeriodoDto {
    @ApiProperty({ type: ClimaPeriodoDto }) clima: ClimaPeriodoDto;
    @ApiProperty({ type: MarPeriodoDto }) mar: MarPeriodoDto;
}

export class PrevisaoDiaDto {
    @ApiProperty() data: string;
    @ApiProperty({ nullable: true }) nascerSol: string | null;
    @ApiProperty({ nullable: true }) porDoSol: string | null;
    @ApiProperty({ type: 'object', additionalProperties: { $ref: '#/components/schemas/PrevisaoPeriodoDto' } }) periodos: Record<string, PrevisaoPeriodoDto>;
}

export class PrevisaoHorarioDto extends PrevisaoPeriodoDto {
    @ApiProperty({ example: '2026-11-29T06:00' }) horario: string;
}

export class PrevisaoPraiaDto {
    @ApiProperty({ type: PraiaResumoDto }) praia: PraiaResumoDto;
    @ApiProperty({ enum: ['fresh', 'stale', 'partial', 'failed'] }) status: string;
    @ApiProperty({ nullable: true }) geradoEm: string | null;
    @ApiProperty({ nullable: true }) atualizadoEm: string | null;
    @ApiProperty({ nullable: true }) expiraEm: string | null;
    @ApiProperty({ type: [FonteDadosDto] }) fontes: FonteDadosDto[];
    @ApiPropertyOptional({ type: [PrevisaoDiaDto] }) dias?: PrevisaoDiaDto[];
    @ApiPropertyOptional() data?: string;
    @ApiPropertyOptional({ type: [PrevisaoHorarioDto] }) horarios?: PrevisaoHorarioDto[];
}

class DataDto<T> { dados: T; }
class HttpResponseDto<T> {
    data: T;
    statusCode: number;
    message: string | null;
}

export class ListarPraiasDataDto extends DataDto<PraiaResumoDto[]> { @ApiProperty({ type: [PraiaResumoDto] }) declare dados: PraiaResumoDto[]; }
export class ConsultarPraiaDataDto extends DataDto<PraiaDetalheDto> { @ApiProperty({ type: PraiaDetalheDto }) declare dados: PraiaDetalheDto; }
export class CondicoesPraiaDataDto extends DataDto<CondicoesPraiaDto> { @ApiProperty({ type: CondicoesPraiaDto }) declare dados: CondicoesPraiaDto; }
export class PrevisaoPraiaDataDto extends DataDto<PrevisaoPraiaDto> { @ApiProperty({ type: PrevisaoPraiaDto }) declare dados: PrevisaoPraiaDto; }
export class RecomendacoesDataDto extends DataDto<RecomendacoesDto> { @ApiProperty({ type: RecomendacoesDto }) declare dados: RecomendacoesDto; }

export class ListarPraiasHttpResponseDto extends HttpResponseDto<ListarPraiasDataDto> {
    @ApiProperty({ type: ListarPraiasDataDto }) declare data: ListarPraiasDataDto;
    @ApiProperty() declare statusCode: number;
    @ApiProperty({ nullable: true }) declare message: string | null;
}
export class ConsultarPraiaHttpResponseDto extends HttpResponseDto<ConsultarPraiaDataDto> {
    @ApiProperty({ type: ConsultarPraiaDataDto }) declare data: ConsultarPraiaDataDto;
    @ApiProperty() declare statusCode: number;
    @ApiProperty({ nullable: true }) declare message: string | null;
}
export class CondicoesPraiaHttpResponseDto extends HttpResponseDto<CondicoesPraiaDataDto> {
    @ApiProperty({ type: CondicoesPraiaDataDto }) declare data: CondicoesPraiaDataDto;
    @ApiProperty() declare statusCode: number;
    @ApiProperty({ nullable: true }) declare message: string | null;
}
export class PrevisaoPraiaHttpResponseDto extends HttpResponseDto<PrevisaoPraiaDataDto> {
    @ApiProperty({ type: PrevisaoPraiaDataDto }) declare data: PrevisaoPraiaDataDto;
    @ApiProperty() declare statusCode: number;
    @ApiProperty({ nullable: true }) declare message: string | null;
}
export class RecomendacoesHttpResponseDto extends HttpResponseDto<RecomendacoesDataDto> {
    @ApiProperty({ type: RecomendacoesDataDto }) declare data: RecomendacoesDataDto;
    @ApiProperty() declare statusCode: number;
    @ApiProperty({ nullable: true }) declare message: string | null;
}
