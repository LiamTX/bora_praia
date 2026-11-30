import { Controller, Get } from '@nestjs/common';
import { ApiResponse, ApiTags } from '@nestjs/swagger';
import { Response } from '@application/response';
import { AppError } from '@application/error';
import { HealthService } from '@nest/_modules/health/health.service';

@ApiTags('health')
@Controller()
export class HealthController {
    constructor(private readonly healthService: HealthService) {}

    @ApiResponse({ status: 200, description: 'Banco disponível e estado da última rotina.' })
    @ApiResponse({ status: 503, description: 'Banco indisponível.' })
    @Get('health')
    async execute() {
        const health = await this.healthService.execute();
        if (health.status !== 'ok') throw new AppError('Serviço indisponível.', 503, health);
        return Response.success(health);
    }
}
