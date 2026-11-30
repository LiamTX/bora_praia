import { DataSource, QueryRunner } from 'typeorm';
import { IIngestionLockService } from '@domain/_services/ingestion-lock/ingestion-lock.service';

export class DatabaseIngestionLockService implements IIngestionLockService {
    private queryRunner: QueryRunner | null = null;

    constructor(private readonly dataSource: DataSource) {}

    async adquirir(): Promise<boolean> {
        if (this.queryRunner) return false;
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        const [result] = await queryRunner.query('SELECT pg_try_advisory_lock(731942) AS locked');
        if (!result.locked) {
            await queryRunner.release();
            return false;
        }
        this.queryRunner = queryRunner;
        return true;
    }

    async liberar(): Promise<void> {
        if (!this.queryRunner) return;
        const queryRunner = this.queryRunner;
        this.queryRunner = null;
        await queryRunner.query('SELECT pg_advisory_unlock(731942)');
        await queryRunner.release();
    }
}
