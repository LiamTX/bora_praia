import { RateLimitGuard } from '@nest/_guards/rate-limit.guard';
import { DataSource } from 'typeorm';

function context(path = '/api/v1/praias') {
    const response = { setHeader: jest.fn() };
    const host = {
        getRequest: () => ({ originalUrl: path, ip: '127.0.0.1', socket: {} }),
        getResponse: () => response,
    };
    return { context: { switchToHttp: () => host } as any, response };
}

describe('RateLimitGuard', () => {
    afterEach(() => {
        delete process.env.RATE_LIMIT_MAX;
        delete process.env.RATE_LIMIT_WINDOW_MS;
    });

    it('permite navegação dentro do limite e informa headers', async () => {
        const dataSource = { query: jest.fn().mockResolvedValue([{ hits: 2 }]) } as unknown as DataSource;
        const { context: execution, response } = context();
        const guard = new RateLimitGuard(dataSource);

        await expect(guard.canActivate(execution)).resolves.toBe(true);
        expect(response.setHeader).toHaveBeenCalledWith('X-RateLimit-Remaining', 118);
    });

    it('retorna 429 e Retry-After quando o IP excede o limite', async () => {
        process.env.RATE_LIMIT_MAX = '2';
        const dataSource = { query: jest.fn().mockResolvedValue([{ hits: 3 }]) } as unknown as DataSource;
        const { context: execution, response } = context();
        const guard = new RateLimitGuard(dataSource);

        await expect(guard.canActivate(execution)).rejects.toMatchObject({ statusCode: 429 });
        expect(response.setHeader).toHaveBeenCalledWith('Retry-After', expect.any(Number));
    });

    it('não aplica limite ao health check', async () => {
        const dataSource = { query: jest.fn() } as unknown as DataSource;
        const guard = new RateLimitGuard(dataSource);

        await expect(guard.canActivate(context('/api/v1/health').context)).resolves.toBe(true);
        expect(dataSource.query).not.toHaveBeenCalled();
    });
});
