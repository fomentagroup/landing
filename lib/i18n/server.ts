import { cookies } from 'next/headers';
import type { AbstractIntlMessages, Formats } from 'next-intl';
import { getRequestConfig } from 'next-intl/server';
import { LOCALE_COOKIE, defaultLocale, isLocale, type Locale } from './config';

type Messages = Record<string, unknown>;

/** The landing only runs in Costa Rica: colones, whole units, Costa Rica time. */
const COUNTRY = { currency: 'CRC', timeZone: 'America/Costa_Rica', digits: 0 };

/**
 * Locale: the FOMENTA_LOCALE cookie, else es-CR (the browser's language is ignored; English is
 * one click away in the header). Messages: the shared catalogue plus the landing's own.
 */
export function createRequestConfig(
  appMessages: (locale: Locale) => Promise<{ default: Messages }>,
) {
  return getRequestConfig(async () => {
    const saved = (await cookies()).get(LOCALE_COOKIE)?.value;
    const locale = isLocale(saved) ? saved : defaultLocale;
    const [shared, own] = await Promise.all([
      import(`./messages/${locale}.json`) as Promise<{ default: Messages }>,
      appMessages(locale),
    ]);
    return {
      locale,
      timeZone: COUNTRY.timeZone,
      formats,
      messages: { ...shared.default, ...own.default } as AbstractIntlMessages,
    };
  });
}

const formats: Formats = {
  number: {
    money: {
      style: 'currency',
      currency: COUNTRY.currency,
      minimumFractionDigits: COUNTRY.digits,
      maximumFractionDigits: COUNTRY.digits,
    },
    count: { maximumFractionDigits: 0 },
    percent: { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 },
  },
  dateTime: {
    short: { day: 'numeric', month: 'short' },
    long: { day: 'numeric', month: 'long', year: 'numeric' },
    monthYear: { month: 'long', year: 'numeric' },
    time: { hour: '2-digit', minute: '2-digit' },
  },
};
