import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import {
  ApiCookieAuth,
  ApiExtraModels,
  ApiOperation,
  ApiResponse,
  ApiTags,
  getSchemaPath,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { ApiErrorResponseDto } from '../../common/http/api-error.swagger';
import { resolvedEnv } from '../../config/load-env';
import { SWAGGER_ACCESS_COOKIE_AUTH } from './auth.constants';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';
import { LoginBodyDto, RegisterBodyDto } from './dto/auth.dto';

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
@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Throttle({
    default: {
      limit: resolvedEnv.THROTTLE_AUTH_LIMIT,
      ttl: resolvedEnv.THROTTLE_TTL_MS,
    },
  })
  @Post('register')
  @ApiOperation({ summary: 'Регистрация (куки access + refresh)' })
  @ApiResponse({ status: 409, description: 'Email уже занят' })
  async register(
    @Body() body: RegisterBodyDto,
    @Req() req: FastifyRequest,
    @Res({ passthrough: true }) reply: FastifyReply,
  ) {
    await this.authService.register(body, req.locale, reply);
    return { ok: true as const };
  }

  @Throttle({
    default: {
      limit: resolvedEnv.THROTTLE_AUTH_LIMIT,
      ttl: resolvedEnv.THROTTLE_TTL_MS,
    },
  })
  @Post('login')
  @ApiOperation({ summary: 'Вход (куки access + refresh)' })
  @ApiResponse({ status: 401, description: 'Неверные учётные данные' })
  async login(
    @Body() body: LoginBodyDto,
    @Req() req: FastifyRequest,
    @Res({ passthrough: true }) reply: FastifyReply,
  ) {
    await this.authService.login(body, req.locale, reply);
    return { ok: true as const };
  }

  @Post('refresh')
  @ApiOperation({ summary: 'Обновление пары токенов по refresh cookie' })
  @ApiResponse({ status: 401, description: 'Сессия недействительна' })
  async refresh(
    @Req() req: FastifyRequest,
    @Res({ passthrough: true }) reply: FastifyReply,
  ) {
    await this.authService.refresh(req.cookies, req.locale, reply);
    return { ok: true as const };
  }

  @Post('logout')
  @ApiOperation({ summary: 'Выход (отзыв refresh, очистка кук)' })
  async logout(
    @Req() req: FastifyRequest,
    @Res({ passthrough: true }) reply: FastifyReply,
  ) {
    await this.authService.logout(req.cookies, reply);
    return { ok: true as const };
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiCookieAuth(SWAGGER_ACCESS_COOKIE_AUTH)
  @ApiOperation({ summary: 'Текущий пользователь (JWT в cookie)' })
  @ApiResponse({ status: 401, description: 'Не авторизован' })
  async me(@Req() req: FastifyRequest) {
    return this.authService.me(req.user!.userId, req.locale);
  }
}
