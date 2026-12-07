/** Languages the landing runs in. Spanish for Costa Rica is the default; English is available. */
export const locales = ['es-CR', 'en'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'es-CR';

/** Set by the language switcher; read on every request. */
export const LOCALE_COOKIE = 'FOMENTA_LOCALE';

export function isLocale(value: string | undefined | null): value is Locale {
  return locales.includes(value as Locale);
}
