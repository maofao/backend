export const SUPPORTED_LOCALES = ['en', 'ru'] as const;
export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number];

export const DEFAULT_LOCALE: SupportedLocale = 'en';

export function resolveLocale(
  acceptLanguage: string | undefined,
): SupportedLocale {
  if (!acceptLanguage) {
    return DEFAULT_LOCALE;
  }
  const tags = acceptLanguage
    .split(',')
    .map((part) => part.trim().split(';')[0]?.toLowerCase())
    .filter(Boolean);
  for (const tag of tags) {
    const base = tag.split('-')[0];
    if (base === 'ru') {
      return 'ru';
    }
    if (base === 'en') {
      return 'en';
    }
  }
  return DEFAULT_LOCALE;
}
