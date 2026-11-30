export const RECOMENDACAO_CONFIG = {
    chuva: { moderadaPct: 30, altaPct: 60, penalidadeModerada: 10, penalidadeAlta: 30, penalidadeAltaSurf: 15 },
    vento: { moderadoKmH: 18, forteKmH: 30, penalidadeModerada: 10, penalidadeForte: 25 },
    ondas: {
        semDados: 30,
        surfBaixaM: 0.4,
        surfAltaM: 2.5,
        penalidadeSurfBaixa: 35,
        penalidadeSurfAlta: 40,
        limiteCriancasM: 0.6,
        limiteBanhoM: 1,
        limiteRelaxarM: 1.5,
        penalidadeIntermediariaCriancas: 30,
        penalidadeForteCriancas: 50,
        penalidadeIntermediaria: 20,
        penalidadeForte: 35,
    },
    criancasSemPerfilFamilia: 15,
    apresentacao: {
        vento: { escala: ['Leve', 'Moderado', 'Forte', 'Muito forte'], muitoForteKmH: 50 },
        ondas: { escala: ['Baixas', 'Moderadas', 'Altas', 'Muito altas'], baixasAteM: 0.5, moderadasAteM: 1 },
        chuva: { escala: ['Baixa', 'Moderada', 'Alta'] },
    },
} as const;
