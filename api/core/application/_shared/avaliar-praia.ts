import { interpretarMetricas } from '@application/_shared/interpretar-metricas';
import { RECOMENDACAO_CONFIG as config } from '@application/_shared/recomendacao.config';
import {
    AlertaDTO,
    AvaliacaoPraiaDTO,
    ClimaPeriodoDTO,
    ConfiancaDTO,
    MarPeriodoDTO,
    ObjetivoDTO,
    SituacaoDTO,
} from '@domain/_usecase/praias/condicoes-praia.dto';
import { IPraia } from '@domain/db/entities/praia.entity';

function situacao(nota: number): SituacaoDTO {
    if (nota >= 80) return 'muito_favoravel';
    if (nota >= 65) return 'favoravel';
    if (nota >= 50) return 'moderada';
    if (nota >= 35) return 'pouco_favoravel';
    return 'desfavoravel';
}

export function avaliarPraia(
    praia: IPraia,
    objetivo: ObjetivoDTO,
    clima: ClimaPeriodoDTO,
    mar: MarPeriodoDTO,
): AvaliacaoPraiaDTO {
    let nota = 100;
    const motivos: string[] = [];
    const alertas: AlertaDTO[] = praia.alertasEstruturais.map((alerta) => ({
        ...alerta,
        severidade: 'informativa',
        fonte: null,
        atualizadoEm: null,
    }));
    let dadosDisponiveis = 0;

    if (praia.requerBalneabilidadeRecente) {
        alertas.push({
            codigo: 'balneabilidade-indisponivel',
            mensagem: 'A avaliação não inclui um boletim recente de balneabilidade; consulte o IMA antes do banho.',
            severidade: 'atencao',
            fonte: null,
            atualizadoEm: null,
        });
    }

    if (clima.probabilidadeChuvaMaximaPct === null) {
        alertas.push({
            codigo: 'chuva-indisponivel',
            mensagem: 'A probabilidade de chuva não está disponível para este período.',
            severidade: 'atencao',
            fonte: 'open-meteo-forecast',
            atualizadoEm: null,
        });
    } else {
        dadosDisponiveis++;
        if (clima.probabilidadeChuvaMaximaPct >= config.chuva.altaPct) {
            nota -= objetivo === 'surf' ? config.chuva.penalidadeAltaSurf : config.chuva.penalidadeAlta;
            motivos.push(`A probabilidade máxima de chuva é ${clima.probabilidadeChuvaMaximaPct}%.`);
        } else if (clima.probabilidadeChuvaMaximaPct >= config.chuva.moderadaPct) {
            nota -= config.chuva.penalidadeModerada;
            motivos.push(`Há possibilidade de chuva no período (${clima.probabilidadeChuvaMaximaPct}%).`);
        } else {
            motivos.push(`A probabilidade máxima de chuva é baixa (${clima.probabilidadeChuvaMaximaPct}%).`);
        }
    }

    if (clima.velocidadeVentoMediaKmH === null) {
        alertas.push({
            codigo: 'vento-indisponivel',
            mensagem: 'A previsão de vento não está disponível para este período.',
            severidade: 'atencao',
            fonte: 'open-meteo-forecast',
            atualizadoEm: null,
        });
    } else {
        dadosDisponiveis++;
        const vento = clima.velocidadeVentoMediaKmH;
        if (objetivo !== 'surf' && vento >= config.vento.forteKmH) {
            nota -= config.vento.penalidadeForte;
            motivos.push(`O vento médio de ${vento} km/h reduz o conforto previsto.`);
        } else if (objetivo !== 'surf' && vento >= config.vento.moderadoKmH) {
            nota -= config.vento.penalidadeModerada;
            motivos.push(`O vento médio previsto é ${vento} km/h.`);
        } else {
            motivos.push(`O vento médio previsto é ${vento} km/h.`);
        }
    }

    if (mar.alturaOndaMaximaM === null) {
        nota -= config.ondas.semDados;
        alertas.push({
            codigo: 'ondas-indisponiveis',
            mensagem: 'A previsão de ondas não está disponível; ausência de dado não representa mar calmo.',
            severidade: 'critica',
            fonte: 'open-meteo-marine',
            atualizadoEm: null,
        });
    } else {
        dadosDisponiveis++;
        const onda = mar.alturaOndaMaximaM;
        if (objetivo === 'surf') {
            if (onda < config.ondas.surfBaixaM) {
                nota -= config.ondas.penalidadeSurfBaixa;
                motivos.push(`A altura máxima prevista de ${onda} m é baixa para surf.`);
            } else if (onda > config.ondas.surfAltaM) {
                nota -= config.ondas.penalidadeSurfAlta;
                motivos.push(`A altura máxima prevista de ${onda} m exige cautela e experiência.`);
            } else {
                motivos.push(`A altura máxima prevista das ondas é ${onda} m.`);
            }
        } else {
            const limite = objetivo === 'criancas' ? config.ondas.limiteCriancasM : objetivo === 'banho' ? config.ondas.limiteBanhoM : config.ondas.limiteRelaxarM;
            if (onda > limite * 1.5) {
                nota -= objetivo === 'criancas' ? config.ondas.penalidadeForteCriancas : config.ondas.penalidadeForte;
                motivos.push(`A altura máxima prevista de ${onda} m é elevada para o objetivo.`);
            } else if (onda > limite) {
                nota -= objetivo === 'criancas' ? config.ondas.penalidadeIntermediariaCriancas : config.ondas.penalidadeIntermediaria;
                motivos.push(`A altura máxima prevista de ${onda} m requer atenção para o objetivo.`);
            } else {
                motivos.push(`A altura máxima prevista das ondas é ${onda} m.`);
            }
        }
    }

    if (objetivo === 'criancas' && !praia.indicacaoEstatica.includes('familia')) {
        nota -= config.criancasSemPerfilFamilia;
        motivos.push('O cadastro editorial não destaca este local como procurado por famílias.');
    }

    const confianca: ConfiancaDTO = dadosDisponiveis === 3 ? 'alta' : dadosDisponiveis === 0 ? 'baixa' : 'media';
    if (dadosDisponiveis === 0) nota = Math.min(nota, 34);
    nota = Math.max(0, Math.min(100, Math.round(nota)));

    return { nota, situacao: situacao(nota), motivos, alertas, confianca, metricas: interpretarMetricas(objetivo, clima, mar) };
}
