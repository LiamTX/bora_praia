import { CanActivate, ExecutionContext } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { AppError } from '@application/error';

export class RateLimitGuard implements CanActivate {
    constructor(private readonly dataSource: DataSource) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest();
        const response = context.switchToHttp().getResponse();
        const path = request.originalUrl || request.url;
        if (!path.startsWith('/api/v1/') || path.startsWith('/api/v1/health')) return true;

        const max = this.integerEnv('RATE_LIMIT_MAX', 120);
        const windowMs = this.integerEnv('RATE_LIMIT_WINDOW_MS', 60000);
        const now = Date.now();
        const windowStartedAt = new Date(now - (now % windowMs));
        const ip = request.ip || request.socket?.remoteAddress || 'unknown';
        const [bucket] = await this.dataSource.query(
            `INSERT INTO rate_limit_buckets (bucket_key, window_started_at, hits, updated_at)
             VALUES ($1, $2, 1, now())
             ON CONFLICT (bucket_key) DO UPDATE SET
                hits = CASE WHEN rate_limit_buckets.window_started_at = $2 THEN rate_limit_buckets.hits + 1 ELSE 1 END,
                window_started_at = $2,
                updated_at = now()
             RETURNING hits`,
            [ip, windowStartedAt],
        );
        const remaining = Math.max(0, max - bucket.hits);
        const retryAfter = Math.max(1, Math.ceil((windowStartedAt.getTime() + windowMs - now) / 1000));
        response.setHeader('X-RateLimit-Limit', max);
        response.setHeader('X-RateLimit-Remaining', remaining);
        response.setHeader('X-RateLimit-Reset', Math.ceil((windowStartedAt.getTime() + windowMs) / 1000));
        if (bucket.hits > max) {
            response.setHeader('Retry-After', retryAfter);
            throw new AppError('Limite de requisições excedido. Tente novamente mais tarde.', 429);
        }
        return true;
    }

    private integerEnv(name: string, fallback: number): number {
        const value = Number(process.env[name]);
        return Number.isInteger(value) && value > 0 ? value : fallback;
    }
}
