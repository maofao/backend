import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { FastifyReply, FastifyRequest } from 'fastify';
import {
  ZodSchemaDeclarationException,
  ZodSerializationException,
  ZodValidationException,
} from 'nestjs-zod';
import { I18nService } from '../i18n/i18n.service';
import type { SupportedLocale } from '../i18n/locales';
import type { ApiErrorBody } from './api-error.types';

function isProduction(): boolean {
  return process.env.NODE_ENV === 'production';
}

function extractHttpExceptionPayload(exception: HttpException): {
  status: number;
  message: string;
  details?: unknown;
} {
  const status = exception.getStatus();
  const res = exception.getResponse();
  if (typeof res === 'string') {
    return { status, message: res };
  }
  if (typeof res === 'object' && res !== null) {
    const obj = res as Record<string, unknown>;
    const rawMessage = obj['message'];
    const message = Array.isArray(rawMessage)
      ? rawMessage.map(String).join(', ')
      : typeof rawMessage === 'string'
        ? rawMessage
        : exception.message;
    const rest: Record<string, unknown> = { ...obj };
    delete rest['message'];
    delete rest['statusCode'];
    delete rest['error'];
    const details = Object.keys(rest).length > 0 ? rest : undefined;
    return { status, message, details };
  }
  return { status, message: exception.message };
}

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  constructor(private readonly i18n: I18nService) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const reply = ctx.getResponse<FastifyReply>();
    const req = ctx.getRequest<FastifyRequest>();
    const locale: SupportedLocale = req.locale;
    const requestId = req.requestId;

    const timestamp = new Date().toISOString();
    const prod = isProduction();

    let body: ApiErrorBody;

    if (exception instanceof ZodValidationException) {
      const zodError = exception.getZodError();
      const issues =
        zodError &&
        typeof zodError === 'object' &&
        'issues' in zodError &&
        Array.isArray(zodError.issues)
          ? zodError.issues
          : undefined;
      body = {
        statusCode: HttpStatus.BAD_REQUEST,
        message: this.i18n.t('errors.validation', locale),
        code: 'VALIDATION_ERROR',
        requestId,
        timestamp,
        ...(issues !== undefined ? { details: { issues } } : {}),
      };
    } else if (
      exception instanceof ZodSerializationException ||
      exception instanceof ZodSchemaDeclarationException
    ) {
      this.logger.error(
        `[${requestId}] ${exception.constructor.name}: ${exception.message}`,
        exception.stack,
      );
      body = {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: this.i18n.t('errors.internal', locale),
        code:
          exception instanceof ZodSerializationException
            ? 'SERIALIZATION_ERROR'
            : 'SCHEMA_DECLARATION_ERROR',
        requestId,
        timestamp,
        ...(!prod && exception instanceof Error
          ? { details: { reason: exception.message } }
          : {}),
      };
    } else if (exception instanceof HttpException) {
      const { status, message, details } =
        extractHttpExceptionPayload(exception);
      body = {
        statusCode: status,
        message,
        code: `HTTP_${status}`,
        requestId,
        timestamp,
        ...(details !== undefined ? { details } : {}),
      };
    } else if (exception instanceof Error) {
      this.logger.error(`[${requestId}] ${exception.message}`, exception.stack);
      body = {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: prod
          ? this.i18n.t('errors.internal', locale)
          : exception.message,
        code: 'INTERNAL_ERROR',
        requestId,
        timestamp,
      };
    } else {
      this.logger.error(
        `[${requestId}] Unhandled non-Error: ${String(exception)}`,
      );
      body = {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: this.i18n.t('errors.internal', locale),
        code: 'UNKNOWN_ERROR',
        requestId,
        timestamp,
      };
    }

    if (!reply.sent) {
      reply.status(body.statusCode).send(body);
    }
  }
}
