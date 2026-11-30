import 'dotenv/config';
import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '@nest/app.module';
import { PraiaSchedule } from '@nest/_modules/praia/praia.schedule';

async function execute() {
    const app = await NestFactory.createApplicationContext(AppModule, { logger: ['error', 'warn', 'log'] });
    try {
        await app.get(PraiaSchedule).atualizarPrevisoes();
    } finally {
        await app.close();
    }
}

execute().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
