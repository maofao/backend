import { Global, Module } from '@nestjs/common';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { GlobalExceptionFilter } from './http/global-exception.filter';
import { I18nService } from './i18n/i18n.service';
import { LocaleInterceptor } from './i18n/locale.interceptor';

@Global()
@Module({
  providers: [
    I18nService,
    {
      provide: APP_INTERCEPTOR,
      useClass: LocaleInterceptor,
    },
    {
      provide: APP_FILTER,
      useClass: GlobalExceptionFilter,
    },
  ],
  exports: [I18nService],
})
export class CommonModule {}
