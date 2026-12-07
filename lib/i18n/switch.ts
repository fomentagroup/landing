'use client';

import { useLocale } from 'next-intl';
import { useRouter } from 'next/navigation';
import { LOCALE_COOKIE, locales, type Locale } from './config';

/**
 * The person's language choice: saved in a cookie for a year, then the page re-renders on the
 * server in that language. Returns the current locale, the others to offer, and the setter.
 */
export function useLocaleSwitch() {
  const current = useLocale() as Locale;
  const router = useRouter();
  return {
    current,
    others: locales.filter((locale) => locale !== current),
    setLocale(locale: Locale) {
      document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=31536000; samesite=lax`;
      router.refresh();
    },
  };
}
