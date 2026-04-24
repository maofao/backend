import cookie from '@fastify/cookie';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import type { FastifyServerOptions } from 'fastify';
import type { IncomingMessage } from 'node:http';
import { randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';
import {
  FastifyAdapter,
  NestFastifyApplication,
} from '@nestjs/platform-fastify';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { cleanupOpenApiDoc } from 'nestjs-zod';
import { AppModule } from './app.module';
import { ApiErrorResponseDto } from './common/http/api-error.swagger';
import { SWAGGER_ACCESS_COOKIE_AUTH } from './modules/auth/auth.constants';
import { pickIncomingHeader } from './common/http/headers';
import { FastifyLoggerAdapter } from './common/logging/fastify-logger.adapter';
import { parseCorsOrigin } from './config/cors.util';
import { resolvedEnv } from './config/load-env';

async function bootstrap() {
  const logLevel =
    resolvedEnv.NODE_ENV === 'production' ? 'info' : resolvedEnv.LOG_LEVEL;

  const usePrettyLog =
    resolvedEnv.NODE_ENV !== 'production' && resolvedEnv.LOG_PRETTY !== 'false';

  const logger: Record<string, unknown> = {
    level: logLevel,
    redact: ['req.headers.authorization', 'req.headers.cookie'],
  };

  if (usePrettyLog) {
    logger.transport = {
      target: 'pino-pretty',
      options: {
        colorize: true,
        translateTime: 'SYS:HH:MM:ss',
        ignore: 'pid,hostname',
        singleLine: true,
      },
    };
  }

  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter({
      bodyLimit: resolvedEnv.BODY_LIMIT_BYTES,
      requestIdHeader: 'x-request-id',
      genReqId: (req: IncomingMessage) => {
        const header = pickIncomingHeader(req.headers, 'x-request-id');
        if (header !== undefined && header.trim().length > 0) {
          return header.trim();
        }
        return randomUUID();
      },
      logger: logger as FastifyServerOptions['logger'],
    }),
    { bufferLogs: true },
  );

  const fastify = app.getHttpAdapter().getInstance();
  app.useLogger(new FastifyLoggerAdapter(fastify.log));

  await fastify.register(cors, {
    origin: parseCorsOrigin(resolvedEnv.CORS_ORIGIN),
    credentials: true,
  });

  await fastify.register(helmet, {
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  });

  await fastify.register(cookie);

  if (
    resolvedEnv.COOKIE_SAME_SITE === 'none' &&
    !(
      resolvedEnv.NODE_ENV === 'production' ||
      resolvedEnv.COOKIE_SECURE === 'true'
    )
  ) {
    throw new Error(
      'COOKIE_SAME_SITE=none requires HTTPS cookies: set COOKIE_SECURE=true or NODE_ENV=production',
    );
  }

  const openApiConfig = new DocumentBuilder()
    .setTitle('Backend API')
    .setDescription('HTTP API')
    .setVersion('1.0')
    .addCookieAuth(SWAGGER_ACCESS_COOKIE_AUTH, {
      type: 'apiKey',
      in: 'cookie',
      name: resolvedEnv.ACCESS_TOKEN_COOKIE_NAME,
    })
    .build();

  const openApiDocument = SwaggerModule.createDocument(app, openApiConfig, {
    extraModels: [ApiErrorResponseDto],
  });

  SwaggerModule.setup('api', app, cleanupOpenApiDoc(openApiDocument), {
    swaggerOptions: {
      persistAuthorization: true,
      withCredentials: true,
    },
  });

  await app.listen(resolvedEnv.PORT, resolvedEnv.HOST);
  fastify.log.info(
    `listening on http://${resolvedEnv.HOST}:${resolvedEnv.PORT} swagger /api`,
  );
}

void bootstrap();
