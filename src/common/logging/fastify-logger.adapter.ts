import { LoggerService } from '@nestjs/common';
import type { FastifyBaseLogger } from 'fastify';

export class FastifyLoggerAdapter implements LoggerService {
  constructor(private readonly logger: FastifyBaseLogger) {}

  log(message: unknown, ...optionalParams: unknown[]): void {
    this.logger.info(this.format(message, optionalParams));
  }

  error(message: unknown, ...optionalParams: unknown[]): void {
    this.logger.error(this.format(message, optionalParams));
  }

  warn(message: unknown, ...optionalParams: unknown[]): void {
    this.logger.warn(this.format(message, optionalParams));
  }

  debug(message: unknown, ...optionalParams: unknown[]): void {
    this.logger.debug(this.format(message, optionalParams));
  }

  verbose(message: unknown, ...optionalParams: unknown[]): void {
    this.logger.trace(this.format(message, optionalParams));
  }

  fatal(message: unknown, ...optionalParams: unknown[]): void {
    this.logger.fatal(this.format(message, optionalParams));
  }

  private format(message: unknown, optionalParams: unknown[]): string {
    return [message, ...optionalParams]
      .map((p) => (typeof p === 'string' ? p : JSON.stringify(p)))
      .join(' ');
  }
}
