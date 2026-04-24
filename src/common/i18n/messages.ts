import type { SupportedLocale } from './locales';

export const messages = {
  'common.ok': { en: 'OK', ru: 'Готово' },
  'errors.validation': {
    en: 'Validation failed',
    ru: 'Ошибка проверки данных',
  },
  'errors.internal': {
    en: 'Internal server error',
    ru: 'Внутренняя ошибка сервера',
  },
} as const satisfies Readonly<
  Record<string, Readonly<Record<SupportedLocale, string>>>
>;

export type MessageKey = keyof typeof messages;

export function getMessage(key: MessageKey, locale: SupportedLocale): string {
  const row = messages[key];
  return row[locale] ?? row.en;
}
