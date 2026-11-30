import { Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { IAtualizarPrevisoesPraiasUseCase } from '@domain/_usecase/previsoes/atualizar-previsoes-praias.usecase';
import { IIngestionLockService } from '@domain/_services/ingestion-lock/ingestion-lock.service';

export class PraiaSchedule {
    private readonly logger = new Logger(PraiaSchedule.name);

    constructor(
        private readonly atualizarPrevisoesUseCase: IAtualizarPrevisoesPraiasUseCase,
        private readonly ingestionLock: IIngestionLockService,
    ) {}

    @Cron(process.env.FORECAST_CRON || '0 * * * *', {
        timeZone: process.env.FORECAST_TIMEZONE || 'America/Sao_Paulo',
    })
    async atualizarPrevisoes(): Promise<void> {
        if (!(await this.ingestionLock.adquirir())) {
            this.logger.warn('Atualização ignorada porque outra execução ainda está em andamento.');
            return;
        }
        try {
            const run = await this.atualizarPrevisoesUseCase.execute();
            this.logger.log(
                `Rotina ${run.id}: ${run.status}; sucessos=${run.successfulPoints}; falhas=${run.failedPoints}.`,
            );
        } finally {
            await this.ingestionLock.liberar();
        }
    }
}
