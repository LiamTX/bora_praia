import { RECOMENDACAO_CONFIG as config } from '@application/_shared/recomendacao.config';
import {
    ClimaPeriodoDTO,
    InterpretacaoMetricaDTO,
    MarPeriodoDTO,
    MetricasAvaliacaoDTO,
    ObjetivoDTO,
} from '@domain/_usecase/praias/condicoes-praia.dto';

const objetivoTexto: Record<ObjetivoDTO, string> = {
    relaxar: 'relaxar',
    banho: 'tomar banho',
    surf: 'surfar',
    criancas: 'ir com crianças',
};

function impactoVento(objetivo: ObjetivoDTO, indice: number): string {
    const prefixo = `Para ${objetivoTexto[objetivo]}: `;
    if (objetivo === 'surf') return `${prefixo}o vento isolado não define a condição; considere também as ondas.`;
    if (indice === 0) return `${prefixo}pouco incômodo esperado com o vento.`;
    if (indice === 1) return `${prefixo}o vento pode incomodar em momentos.`;
    return `${prefixo}o vento tende a causar desconforto e pode carregar areia.`;
}

function interpretarVento(objetivo: ObjetivoDTO, velocidade: number | null): InterpretacaoMetricaDTO | null {
    if (velocidade === null) return null;
    const indiceAtual = velocidade >= config.apresentacao.vento.muitoForteKmH
        ? 3
        : velocidade >= config.vento.forteKmH
            ? 2
            : velocidade >= config.vento.moderadoKmH
                ? 1
                : 0;
    const niveis = ['leve', 'moderado', 'forte', 'muito_forte'] as const;
    return {
        nivel: niveis[indiceAtual],
        rotulo: config.apresentacao.vento.escala[indiceAtual],
        escala: [...config.apresentacao.vento.escala],
        indiceAtual,
        impacto: impactoVento(objetivo, indiceAtual),
    };
}

function impactoOndas(objetivo: ObjetivoDTO, altura: number): string {
    const prefixo = `Para ${objetivoTexto[objetivo]}: `;
    if (objetivo === 'surf') {
        if (altura < config.ondas.surfBaixaM) return `${prefixo}ondas baixas, com pouca força prevista.`;
        if (altura > config.ondas.surfAltaM) return `${prefixo}ondas altas; exigem cautela e experiência.`;
        return `${prefixo}altura compatível com os critérios desta avaliação.`;
    }
    const limite = objetivo === 'criancas' ? config.ondas.limiteCriancasM : objetivo === 'banho' ? config.ondas.limiteBanhoM : config.ondas.limiteRelaxarM;
    if (altura > limite * 1.5) return `${prefixo}ondas elevadas para este objetivo.`;
    if (altura > limite) return `${prefixo}ondas exigem ${objetivo === 'criancas' ? 'atenção redobrada' : 'atenção'}.`;
    if (objetivo === 'criancas') return `${prefixo}ondas dentro do limite adotado; a supervisão continua essencial.`;
    return `${prefixo}ondas dentro do limite adotado nesta avaliação.`;
}

function interpretarOndas(objetivo: ObjetivoDTO, altura: number | null): InterpretacaoMetricaDTO | null {
    if (altura === null) return null;
    const indiceAtual = altura < config.apresentacao.ondas.baixasAteM
        ? 0
        : altura <= config.apresentacao.ondas.moderadasAteM
            ? 1
            : altura <= config.ondas.surfAltaM
                ? 2
                : 3;
    const niveis = ['baixas', 'moderadas', 'altas', 'muito_altas'] as const;
    return {
        nivel: niveis[indiceAtual],
        rotulo: config.apresentacao.ondas.escala[indiceAtual],
        escala: [...config.apresentacao.ondas.escala],
        indiceAtual,
        impacto: impactoOndas(objetivo, altura),
    };
}

function interpretarChuva(objetivo: ObjetivoDTO, probabilidade: number | null): InterpretacaoMetricaDTO | null {
    if (probabilidade === null) return null;
    const indiceAtual = probabilidade >= config.chuva.altaPct ? 2 : probabilidade >= config.chuva.moderadaPct ? 1 : 0;
    const niveis = ['baixa', 'moderada', 'alta'] as const;
    const descricao = indiceAtual === 2
        ? 'alta chance de chuva no período.'
        : indiceAtual === 1
            ? 'pode chover durante o período.'
            : 'baixa chance de chuva no período.';
    return {
        nivel: niveis[indiceAtual],
        rotulo: config.apresentacao.chuva.escala[indiceAtual],
        escala: [...config.apresentacao.chuva.escala],
        indiceAtual,
        impacto: `Para ${objetivoTexto[objetivo]}: ${descricao}`,
    };
}

export function interpretarMetricas(
    objetivo: ObjetivoDTO,
    clima: ClimaPeriodoDTO,
    mar: MarPeriodoDTO,
): MetricasAvaliacaoDTO {
    return {
        vento: interpretarVento(objetivo, clima.velocidadeVentoMediaKmH),
        ondas: interpretarOndas(objetivo, mar.alturaOndaMaximaM),
        chuva: interpretarChuva(objetivo, clima.probabilidadeChuvaMaximaPct),
    };
}
