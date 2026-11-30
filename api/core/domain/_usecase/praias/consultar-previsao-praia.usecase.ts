import { ClimaPeriodoDTO, FonteDadosDTO, MarPeriodoDTO } from '@domain/_usecase/praias/condicoes-praia.dto';
import { PraiaResumoDTO } from '@domain/_usecase/praias/praia.dto';
import { ForecastLatestStatus } from '@domain/db/entities/forecast-latest.entity';

export interface ConsultarPrevisaoPraiaInput {
    slug: string;
    data?: string;
    dias?: number;
}

export interface PrevisaoPeriodoDTO {
    clima: ClimaPeriodoDTO;
    mar: MarPeriodoDTO;
}

export interface PrevisaoDiaDTO {
    data: string;
    nascerSol: string | null;
    porDoSol: string | null;
    periodos: { manha: PrevisaoPeriodoDTO; tarde: PrevisaoPeriodoDTO; dia: PrevisaoPeriodoDTO };
}

export interface PrevisaoHorarioDTO extends PrevisaoPeriodoDTO {
    horario: string;
}

export interface PrevisaoPraiaDTO {
    praia: PraiaResumoDTO;
    status: ForecastLatestStatus;
    geradoEm: string | null;
    atualizadoEm: string | null;
    expiraEm: string | null;
    fontes: FonteDadosDTO[];
    dias?: PrevisaoDiaDTO[];
    data?: string;
    horarios?: PrevisaoHorarioDTO[];
}

export interface ConsultarPrevisaoPraiaResponseDTO {
    dados: PrevisaoPraiaDTO;
}

export interface IConsultarPrevisaoPraiaUseCase {
    execute(input: ConsultarPrevisaoPraiaInput): Promise<ConsultarPrevisaoPraiaResponseDTO>;
}
