import { Controller, Get, Param, Query, UsePipes, ValidationPipe } from '@nestjs/common';
import { ApiExtraModels, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Response } from '@application/response';
import { PraiaService } from '@nest/_modules/praia/praia.service';
import { ConsultarPraiaRequestDto } from '@nest/_modules/praia/dto/consultar-praia.dto';
import { ConsultarCondicoesPraiaRequestDto } from '@nest/_modules/praia/dto/consultar-condicoes-praia.dto';
import { ConsultarPrevisaoPraiaRequestDto } from '@nest/_modules/praia/dto/consultar-previsao-praia.dto';
import { ObterRecomendacoesRequestDto } from '@nest/_modules/praia/dto/obter-recomendacoes.dto';
import {
    ApiErrorDataDto,
    AlertaDto,
    AvaliacaoPraiaDto,
    FonteDadosDto,
    PrevisaoPeriodoDto,
    CondicoesPraiaHttpResponseDto,
    ConsultarPraiaHttpResponseDto,
    ListarPraiasHttpResponseDto,
    PrevisaoPraiaHttpResponseDto,
    RecomendacoesHttpResponseDto,
} from '@nest/_modules/praia/dto/praia-response.dto';

@ApiTags('praias')
@ApiExtraModels(AvaliacaoPraiaDto, AlertaDto, FonteDadosDto, PrevisaoPeriodoDto)
@ApiResponse({ status: 400, type: ApiErrorDataDto, description: 'Parâmetros inválidos.' })
@ApiResponse({ status: 429, type: ApiErrorDataDto, description: 'Rate limit excedido.' })
@ApiResponse({ status: 503, type: ApiErrorDataDto, description: 'Previsão indisponível.' })
@Controller()
export class PraiaController {
    constructor(private readonly praiaService: PraiaService) {}

    @UsePipes(new ValidationPipe({ transform: true }))
    @ApiResponse({ status: 200, type: ListarPraiasHttpResponseDto })
    @Get('praias')
    async listar() {
        return Response.success(await this.praiaService.listar({}));
    }

    @UsePipes(new ValidationPipe({ transform: true }))
    @ApiResponse({ status: 200, type: ConsultarPraiaHttpResponseDto })
    @Get('praias/:slug')
    async consultar(@Param() input: ConsultarPraiaRequestDto) {
        return Response.success(await this.praiaService.consultar(input));
    }

    @UsePipes(new ValidationPipe({ transform: true }))
    @ApiResponse({ status: 200, type: CondicoesPraiaHttpResponseDto })
    @Get('praias/:slug/condicoes')
    async consultarCondicoes(
        @Param() params: ConsultarPraiaRequestDto,
        @Query() query: ConsultarCondicoesPraiaRequestDto,
    ) {
        return Response.success(await this.praiaService.consultarCondicoes({ ...params, ...query }));
    }

    @UsePipes(new ValidationPipe({ transform: true }))
    @ApiResponse({ status: 200, type: PrevisaoPraiaHttpResponseDto })
    @ApiResponse({ status: 400, description: 'Combinação de data e dias inválida.' })
    @ApiResponse({ status: 404, description: 'Praia não encontrada.' })
    @ApiResponse({ status: 422, description: 'Data fora do horizonte.' })
    @ApiResponse({ status: 429, description: 'Rate limit excedido.' })
    @Get('praias/:slug/previsao')
    async consultarPrevisao(
        @Param() params: ConsultarPraiaRequestDto,
        @Query() query: ConsultarPrevisaoPraiaRequestDto,
    ) {
        return Response.success(await this.praiaService.consultarPrevisao({ ...params, ...query }));
    }

    @UsePipes(new ValidationPipe({ transform: true }))
    @ApiResponse({ status: 200, type: RecomendacoesHttpResponseDto })
    @Get('recomendacoes')
    async obterRecomendacoes(@Query() input: ObterRecomendacoesRequestDto) {
        return Response.success(await this.praiaService.obterRecomendacoes(input));
    }
}
