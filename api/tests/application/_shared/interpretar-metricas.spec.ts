import { interpretarMetricas } from '@application/_shared/interpretar-metricas';
import { ClimaPeriodoDTO, MarPeriodoDTO } from '@domain/_usecase/praias/condicoes-praia.dto';

const climaBase: ClimaPeriodoDTO = {
    temperaturaMediaC: 25,
    sensacaoTermicaMediaC: 26,
    probabilidadeChuvaMaximaPct: 10,
    precipitacaoTotalMm: 0,
    velocidadeVentoMediaKmH: 12,
    velocidadeRajadaMaximaKmH: 18,
    direcaoVentoPredominanteGraus: 90,
    codigoTempo: 1,
};

const marBase: MarPeriodoDTO = {
    alturaOndaMediaM: 0.5,
    alturaOndaMaximaM: 0.8,
    direcaoOndaPredominanteGraus: 90,
    periodoOndaMaximoS: 10,
    alturaSwellMaximaM: 0.6,
    direcaoSwellPredominanteGraus: 90,
    periodoSwellMaximoS: 12,
    temperaturaSuperficieAguaMediaC: 23,
};

describe('interpretarMetricas', () => {
    it('classifica vento de 12 km/h como leve e explica o impacto para relaxar', () => {
        const resultado = interpretarMetricas('relaxar', climaBase, marBase);

        expect(resultado.vento).toEqual({
            nivel: 'leve',
            rotulo: 'Leve',
            escala: ['Leve', 'Moderado', 'Forte', 'Muito forte'],
            indiceAtual: 0,
            impacto: 'Para relaxar: pouco incômodo esperado com o vento.',
        });
    });

    it.each([
        [17.9, 'leve', 0],
        [18, 'moderado', 1],
        [29.9, 'moderado', 1],
        [30, 'forte', 2],
        [49.9, 'forte', 2],
        [50, 'muito_forte', 3],
    ])('classifica vento de %s km/h como %s', (velocidade, nivel, indiceAtual) => {
        const resultado = interpretarMetricas('banho', { ...climaBase, velocidadeVentoMediaKmH: velocidade }, marBase);

        expect(resultado.vento).toMatchObject({ nivel, indiceAtual });
    });

    it('mantém a intensidade física entre objetivos e muda somente o impacto', () => {
        const clima = { ...climaBase, velocidadeVentoMediaKmH: 22 };
        const relaxar = interpretarMetricas('relaxar', clima, marBase);
        const surf = interpretarMetricas('surf', clima, marBase);

        expect(surf.vento).toMatchObject({ nivel: relaxar.vento?.nivel, rotulo: relaxar.vento?.rotulo, indiceAtual: relaxar.vento?.indiceAtual });
        expect(surf.vento?.impacto).not.toBe(relaxar.vento?.impacto);
        expect(surf.vento?.impacto).toContain('ondas');
    });

    it.each([
        [0.4, 'baixas', 0],
        [0.5, 'moderadas', 1],
        [1, 'moderadas', 1],
        [1.1, 'altas', 2],
        [2.5, 'altas', 2],
        [2.6, 'muito_altas', 3],
    ])('classifica ondas de %s m como %s', (altura, nivel, indiceAtual) => {
        const resultado = interpretarMetricas('banho', climaBase, { ...marBase, alturaOndaMaximaM: altura });

        expect(resultado.ondas).toMatchObject({ nivel, indiceAtual });
    });

    it('usa os limites existentes para explicar ondas conforme o objetivo', () => {
        const surf = interpretarMetricas('surf', climaBase, { ...marBase, alturaOndaMaximaM: 0.3 });
        const criancas = interpretarMetricas('criancas', climaBase, { ...marBase, alturaOndaMaximaM: 0.8 });
        const banho = interpretarMetricas('banho', climaBase, marBase);

        expect(surf.ondas?.impacto).toContain('pouca força');
        expect(criancas.ondas?.impacto).toContain('atenção redobrada');
        expect(banho.ondas?.impacto).toContain('limite adotado');
    });

    it.each([
        [29, 'baixa', 0],
        [30, 'moderada', 1],
        [59, 'moderada', 1],
        [60, 'alta', 2],
    ])('classifica chance de chuva de %s%% como %s', (probabilidade, nivel, indiceAtual) => {
        const resultado = interpretarMetricas('relaxar', { ...climaBase, probabilidadeChuvaMaximaPct: probabilidade }, marBase);

        expect(resultado.chuva).toMatchObject({ nivel, indiceAtual });
    });

    it('não inventa interpretações para métricas ausentes', () => {
        const resultado = interpretarMetricas(
            'relaxar',
            { ...climaBase, velocidadeVentoMediaKmH: null, probabilidadeChuvaMaximaPct: null },
            { ...marBase, alturaOndaMaximaM: null },
        );

        expect(resultado).toEqual({ vento: null, ondas: null, chuva: null });
    });
});
