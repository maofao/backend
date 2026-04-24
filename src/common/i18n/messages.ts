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
  'errors.emailTaken': {
    en: 'This email is already registered',
    ru: 'Этот email уже зарегистрирован',
  },
  'errors.invalidCredentials': {
    en: 'Invalid email or password',
    ru: 'Неверный email или пароль',
  },
  'errors.unauthorized': {
    en: 'Unauthorized',
    ru: 'Требуется авторизация',
  },
  'errors.sessionExpired': {
    en: 'Session expired or invalid',
    ru: 'Сессия истекла или недействительна',
  },
} as const satisfies Readonly<
  Record<string, Readonly<Record<SupportedLocale, string>>>
>;

export type MessageKey = keyof typeof messages;

export function getMessage(key: MessageKey, locale: SupportedLocale): string {
  const row = messages[key];
  return row[locale] ?? row.en;
}
