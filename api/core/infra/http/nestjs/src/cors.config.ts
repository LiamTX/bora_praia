import { CorsOptions } from '@nestjs/common/interfaces/external/cors-options.interface';

export function corsOptions(env: NodeJS.ProcessEnv = process.env): CorsOptions {
    const configured = env.CORS_ORIGINS?.split(',').map((origin) => origin.trim()).filter(Boolean);
    const origins = configured ?? (env.NODE_ENV === 'production' ? [] : ['http://localhost:3000', 'http://localhost:3001']);
    return {
        origin: (origin, callback) => callback(null, !origin || origins.includes(origin)),
        methods: ['GET', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Accept'],
        credentials: false,
        optionsSuccessStatus: 204,
    };
}
