import { Injectable } from '@nestjs/common';
import type { SupportedLocale } from './locales';
import { getMessage, type MessageKey } from './messages';

@Injectable()
export class I18nService {
  t(key: MessageKey, locale: SupportedLocale): string {
    return getMessage(key, locale);
  }
}
