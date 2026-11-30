import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, Matches, Max, Min } from 'class-validator';

export class ConsultarPrevisaoPraiaRequestDto {
    @ApiPropertyOptional({ example: 7, minimum: 1, maximum: 7 })
    @IsOptional()
    @Type(() => Number)
    @IsInt({ message: 'O parâmetro dias deve ser um inteiro.' })
    @Min(1)
    @Max(7)
    dias?: number;

    @ApiPropertyOptional({ example: '2026-11-29' })
    @IsOptional()
    @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'A data deve usar o formato YYYY-MM-DD.' })
    data?: string;
}
