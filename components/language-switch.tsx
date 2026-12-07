'use client';

import { locales, useLocaleSwitch, type Locale } from '../lib/i18n';
import { useTranslations } from 'next-intl';
import { useTransition } from 'react';

/** Each language named in itself, so a visitor finds theirs whatever the page is showing. */
const NAMES: Record<Locale, { short: string; full: string; lang: string }> = {
  'es-CR': { short: 'ES', full: 'Español', lang: 'es' },
  en: { short: 'EN', full: 'English', lang: 'en' },
};

/** ES | EN, printed like the serial on the note. The choice is kept in a cookie for a year. */
export function LanguageSwitch({ className }: { className?: string }) {
  const t = useTranslations('landing.nav');
  const { current, setLocale } = useLocaleSwitch();
  const [pending, startTransition] = useTransition();

  return (
    <div
      role="group"
      aria-label={t('language')}
      className={`serial inline-flex items-center rounded-[4px] border border-ink-line p-0.5 text-xs ${pending ? 'opacity-60' : ''} ${className ?? ''}`}
    >
      {locales.map((locale) => {
        const name = NAMES[locale];
        const active = locale === current;
        return (
          <button
            key={locale}
            type="button"
            lang={name.lang}
            aria-label={name.full}
            aria-pressed={active}
            disabled={pending}
            onClick={() => {
              if (!active) startTransition(() => setLocale(locale));
            }}
            className={`rounded-[3px] px-2 py-1 font-semibold tracking-[0.08em] transition-colors ${
              active ? 'bg-ink text-paper' : 'text-ink-soft hover:text-ink'
            }`}
          >
            {name.short}
          </button>
        );
      })}
    </div>
  );
}
