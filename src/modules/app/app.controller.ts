import { Body, Controller, Get, Post } from '@nestjs/common';
import {
  ApiExtraModels,
  ApiOperation,
  ApiResponse,
  ApiTags,
  getSchemaPath,
} from '@nestjs/swagger';
import { ApiErrorResponseDto } from '../../common/http/api-error.swagger';
import { AppService } from './app.service';
import { EchoBodyDto } from './dto/echo.dto';

@ApiExtraModels(ApiErrorResponseDto)
@ApiResponse({
  status: 400,
  description: 'Ошибка клиента (валидация и т.п.)',
  schema: { $ref: getSchemaPath(ApiErrorResponseDto) },
})
@ApiResponse({
  status: 500,
  description: 'Внутренняя ошибка сервера',
  schema: { $ref: getSchemaPath(ApiErrorResponseDto) },
})
@ApiTags('app')
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  @ApiOperation({ summary: 'Health / hello' })
  getHello(): string {
    return this.appService.getHello();
  }

  @Post('echo')
  @ApiOperation({ summary: 'Echo body (Zod-validated)' })
  echo(@Body() body: EchoBodyDto) {
    return { echo: body.message };
  }
}
