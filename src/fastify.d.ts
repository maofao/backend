import 'fastify';
import type { SupportedLocale } from './common/i18n/locales';

declare module 'fastify' {
  interface FastifyRequest {
    locale: SupportedLocale;
    requestId: string;
    user?: { userId: string };
  }
}
