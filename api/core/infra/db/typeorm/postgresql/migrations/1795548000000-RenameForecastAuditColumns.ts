import { MigrationInterface, QueryRunner } from 'typeorm';

export class RenameForecastAuditColumns1795548000000 implements MigrationInterface {
    name = 'RenameForecastAuditColumns1795548000000';

    async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query('ALTER TABLE forecast_latest RENAME COLUMN criado_em TO created_at');
        await queryRunner.query('ALTER TABLE forecast_latest RENAME COLUMN atualizado_em TO updated_at');
    }

    async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query('ALTER TABLE forecast_latest RENAME COLUMN created_at TO criado_em');
        await queryRunner.query('ALTER TABLE forecast_latest RENAME COLUMN updated_at TO atualizado_em');
    }
}
