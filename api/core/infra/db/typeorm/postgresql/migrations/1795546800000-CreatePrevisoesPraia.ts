import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreatePrevisoesPraia1795546800000 implements MigrationInterface {
    name = 'CreatePrevisoesPraia1795546800000';

    async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE previsoes_praia (
                praia_id varchar(120) PRIMARY KEY,
                clima jsonb NOT NULL,
                mar jsonb NOT NULL,
                consultado_em timestamptz NOT NULL,
                criado_em timestamptz NOT NULL DEFAULT now(),
                atualizado_em timestamptz NOT NULL DEFAULT now()
            )
        `);
    }

    async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query('DROP TABLE previsoes_praia');
    }
}
