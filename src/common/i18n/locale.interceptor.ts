import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { Observable } from 'rxjs';
import { pickIncomingHeader } from '../http/headers';
import { resolveLocale } from './locales';

@Injectable()
export class LocaleInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const req = context.switchToHttp().getRequest<FastifyRequest>();
    const reply = context.switchToHttp().getResponse<FastifyReply>();
    req.requestId = req.id;
    void reply.header('x-request-id', req.id);
    const header = pickIncomingHeader(req.raw.headers, 'accept-language');
    req.locale = resolveLocale(header);
    return next.handle();
  }
}
