import { DataSource } from 'typeorm';
import { IFindLatestIngestionRunRepository } from '@domain/db/repositories/ingestion-run/find-latest-ingestion-run.repository';

export class HealthService {
    constructor(
        private readonly dataSource: DataSource,
        private readonly findLatestRun: IFindLatestIngestionRunRepository,
    ) {}

    async execute() {
        try {
            await this.dataSource.query('SELECT 1');
            const run = await this.findLatestRun.execute();
            return {
                status: 'ok',
                banco: { status: 'disponivel' },
                ultimaRotina: run ? {
                    id: run.id,
                    inicio: new Date(run.startedAt).toISOString(),
                    fim: run.finishedAt ? new Date(run.finishedAt).toISOString() : null,
                    status: run.status,
                    totalPontos: run.totalPoints,
                    pontosComSucesso: run.successfulPoints,
                    pontosComFalha: run.failedPoints,
                } : null,
            };
        } catch {
            return { status: 'error', banco: { status: 'indisponivel' }, ultimaRotina: null };
        }
    }
}
