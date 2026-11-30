import { corsOptions } from '@nest/cors.config';

describe('corsOptions', () => {
    it('permite origens configuradas e rejeita as demais sem credenciais', () => {
        const options = corsOptions({ CORS_ORIGINS: 'http://localhost:3000,https://praiacerta.example' });
        const origin = options.origin as (origin: string | undefined, callback: (error: Error | null, allow: boolean) => void) => void;
        const allowed = jest.fn();
        const rejected = jest.fn();

        origin('https://praiacerta.example', allowed);
        origin('https://malicioso.example', rejected);

        expect(allowed).toHaveBeenCalledWith(null, true);
        expect(rejected).toHaveBeenCalledWith(null, false);
        expect(options.methods).toEqual(['GET', 'OPTIONS']);
        expect(options.credentials).toBe(false);
    });

    it('não usa curinga irrestrito em produção sem configuração', () => {
        const options = corsOptions({ NODE_ENV: 'production' });
        const origin = options.origin as (origin: string | undefined, callback: (error: Error | null, allow: boolean) => void) => void;
        const callback = jest.fn();

        origin('https://qualquer.example', callback);

        expect(callback).toHaveBeenCalledWith(null, false);
    });
});
