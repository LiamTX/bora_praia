import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ScheduleModule } from '@nestjs/schedule';
import { DataSource } from 'typeorm';
import { PraiaModule } from './_modules/praia/praia.module';
import { HealthModule } from './_modules/health/health.module';
import { RateLimitGuard } from './_guards/rate-limit.guard';
import { DATABASE } from './db/database.provider';

@Module({
    imports: [ScheduleModule.forRoot(), PraiaModule, HealthModule],
    controllers: [],
    providers: [{
        provide: APP_GUARD,
        useFactory: (dataSource: DataSource) => new RateLimitGuard(dataSource),
        inject: [DATABASE],
    }],
})
export class AppModule {}
