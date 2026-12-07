'use client';

import { useTranslations } from 'next-intl';
import { useRef, useState, type FormEvent } from 'react';
import { isPhone, useWaitlist } from '../waitlist';

/**
 * The close's reservation: business name and WhatsApp, posted to the same /api/waitlist as the
 * other two landings, so every page fills one list.
 */
export function L3Form() {
  const t = useTranslations('landing.form');
  const close = useTranslations('landing3.close');
  const { reserve, phase, phone } = useWaitlist();
  const [business, setBusiness] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const businessRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);

  if (phase !== 'form') {
    return (
      <p className="l3-done" role="status">
        <svg viewBox="0 0 28 20" aria-hidden="true">
          <circle cx="9" cy="10" r="8" />
          <circle cx="19" cy="10" r="7" fill="none" strokeWidth="2" />
        </svg>
        {close('done', { phone })}
      </p>
    );
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (business.trim().length < 2) {
      setError(t('errors.business'));
      businessRef.current?.focus();
      return;
    }
    if (!isPhone(whatsapp)) {
      setError(t('errors.whatsapp'));
      phoneRef.current?.focus();
      return;
    }
    setError(null);
    setSending(true);
    const result = await reserve(business.trim(), whatsapp);
    setSending(false);
    if (result === 'error') setError(t('errors.network'));
  }

  return (
    <form className="l3-form" onSubmit={submit} noValidate>
      <div className="l3-field">
        <label htmlFor="l3-business">{t('business')}</label>
        <div className="l3-input">
          <input
            id="l3-business"
            ref={businessRef}
            value={business}
            onChange={(event) => setBusiness(event.target.value)}
            placeholder={t('businessPlaceholder')}
            autoComplete="organization"
            aria-invalid={error === t('errors.business')}
          />
        </div>
      </div>
      <div className="l3-field">
        <label htmlFor="l3-whatsapp">{t('whatsapp')}</label>
        <div className="l3-input">
          <span aria-hidden="true">{t('calling')}</span>
          <input
            id="l3-whatsapp"
            ref={phoneRef}
            value={whatsapp}
            onChange={(event) => setWhatsapp(event.target.value)}
            placeholder={t('whatsappPlaceholder')}
            inputMode="tel"
            autoComplete="tel-national"
            aria-invalid={error === t('errors.whatsapp')}
          />
        </div>
      </div>
      <button type="submit" className="l3-btn l3-btn--wide" disabled={sending}>
        {sending ? t('sending') : t('submit')}
      </button>
      {error ? (
        <p className="l3-form-error" role="alert">
          {error}
        </p>
      ) : null}
      <p className="l3-form-fine">{t('fine')}</p>
    </form>
  );
}
