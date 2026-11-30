import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateForecastIngestionAndRateLimit1795547400000 implements MigrationInterface {
    name = 'CreateForecastIngestionAndRateLimit1795547400000';

    async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query('ALTER TABLE previsoes_praia RENAME TO forecast_latest');
        await queryRunner.query('ALTER TABLE forecast_latest RENAME COLUMN praia_id TO forecast_point_id');
        await queryRunner.query('ALTER TABLE forecast_latest RENAME COLUMN clima TO weather_payload');
        await queryRunner.query('ALTER TABLE forecast_latest RENAME COLUMN mar TO marine_payload');
        await queryRunner.query('ALTER TABLE forecast_latest RENAME COLUMN consultado_em TO weather_fetched_at');
        await queryRunner.query('ALTER TABLE forecast_latest ADD COLUMN marine_fetched_at timestamptz');
        await queryRunner.query('ALTER TABLE forecast_latest ADD COLUMN generated_at timestamptz');
        await queryRunner.query('ALTER TABLE forecast_latest ADD COLUMN expires_at timestamptz');
        await queryRunner.query("ALTER TABLE forecast_latest ADD COLUMN status varchar(16) NOT NULL DEFAULT 'fresh'");
        await queryRunner.query('ALTER TABLE forecast_latest ADD COLUMN error_message text');
        await queryRunner.query(`
            UPDATE forecast_latest
            SET marine_fetched_at = weather_fetched_at,
                generated_at = weather_fetched_at,
                expires_at = weather_fetched_at + interval '2 hours'
        `);
        await queryRunner.query('ALTER TABLE forecast_latest ALTER COLUMN weather_payload DROP NOT NULL');
        await queryRunner.query('ALTER TABLE forecast_latest ALTER COLUMN marine_payload DROP NOT NULL');
        await queryRunner.query('ALTER TABLE forecast_latest ALTER COLUMN weather_fetched_at DROP NOT NULL');
        await queryRunner.query("ALTER TABLE forecast_latest ADD CONSTRAINT chk_forecast_latest_status CHECK (status IN ('fresh', 'stale', 'partial', 'failed'))");
        await queryRunner.query(`
            CREATE TABLE ingestion_runs (
                id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
                started_at timestamptz NOT NULL,
                finished_at timestamptz,
                status varchar(16) NOT NULL,
                total_points integer NOT NULL DEFAULT 0,
                successful_points integer NOT NULL DEFAULT 0,
                failed_points integer NOT NULL DEFAULT 0,
                estimated_api_weight numeric,
                error_details jsonb,
                created_at timestamptz NOT NULL DEFAULT now(),
                CONSTRAINT chk_ingestion_runs_status CHECK (status IN ('running', 'success', 'partial', 'failed'))
            )
        `);
        await queryRunner.query(`
            CREATE TABLE rate_limit_buckets (
                bucket_key text PRIMARY KEY,
                window_started_at timestamptz NOT NULL,
                hits integer NOT NULL DEFAULT 0,
                updated_at timestamptz NOT NULL DEFAULT now()
            )
        `);
    }

    async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query('DROP TABLE rate_limit_buckets');
        await queryRunner.query('DROP TABLE ingestion_runs');
        await queryRunner.query('ALTER TABLE forecast_latest DROP CONSTRAINT chk_forecast_latest_status');
        await queryRunner.query('ALTER TABLE forecast_latest DROP COLUMN error_message');
        await queryRunner.query('ALTER TABLE forecast_latest DROP COLUMN status');
        await queryRunner.query('ALTER TABLE forecast_latest DROP COLUMN expires_at');
        await queryRunner.query('ALTER TABLE forecast_latest DROP COLUMN generated_at');
        await queryRunner.query('ALTER TABLE forecast_latest DROP COLUMN marine_fetched_at');
        await queryRunner.query('DELETE FROM forecast_latest WHERE weather_payload IS NULL OR marine_payload IS NULL OR weather_fetched_at IS NULL');
        await queryRunner.query('ALTER TABLE forecast_latest ALTER COLUMN weather_payload SET NOT NULL');
        await queryRunner.query('ALTER TABLE forecast_latest ALTER COLUMN marine_payload SET NOT NULL');
        await queryRunner.query('ALTER TABLE forecast_latest ALTER COLUMN weather_fetched_at SET NOT NULL');
        await queryRunner.query('ALTER TABLE forecast_latest RENAME COLUMN weather_fetched_at TO consultado_em');
        await queryRunner.query('ALTER TABLE forecast_latest RENAME COLUMN marine_payload TO mar');
        await queryRunner.query('ALTER TABLE forecast_latest RENAME COLUMN weather_payload TO clima');
        await queryRunner.query('ALTER TABLE forecast_latest RENAME COLUMN forecast_point_id TO praia_id');
        await queryRunner.query('ALTER TABLE forecast_latest RENAME TO previsoes_praia');
    }
}
