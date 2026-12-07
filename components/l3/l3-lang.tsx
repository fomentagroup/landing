'use client';

import { locales, useLocaleSwitch, type Locale } from '../../lib/i18n';
import { useTranslations } from 'next-intl';
import { useTransition } from 'react';

const NAMES: Record<Locale, { short: string; full: string; lang: string }> = {
  'es-CR': { short: 'ES', full: 'Español', lang: 'es' },
  en: { short: 'EN', full: 'English', lang: 'en' },
};

/** ES | EN in the floating nav; the choice is kept in the shared locale cookie. */
export function L3Lang() {
  const t = useTranslations('landing3.nav');
  const { current, setLocale } = useLocaleSwitch();
  const [pending, startTransition] = useTransition();
  return (
    <div className="l3-lang" role="group" aria-label={t('language')} data-pending={pending}>
      {locales.map((locale) => (
        <button
          key={locale}
          type="button"
          lang={NAMES[locale].lang}
          aria-label={NAMES[locale].full}
          aria-pressed={locale === current}
          disabled={pending}
          onClick={() => {
            if (locale !== current) startTransition(() => setLocale(locale));
          }}
        >
          {NAMES[locale].short}
        </button>
      ))}
    </div>
  );
}
