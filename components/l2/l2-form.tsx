'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { isPhone, useWaitlist } from '../waitlist';
import { useDraft } from './l2-state';

/**
 * The close's reservation: business name (carried over from the card maker) and WhatsApp, posted to
 * the same /api/waitlist as the banknote page.
 */
export function L2Form() {
  const t = useTranslations('landing.form');
  const close = useTranslations('landing2.close');
  const { reserve, phase, phone } = useWaitlist();
  const draft = useDraft();
  const [business, setBusiness] = useState('');
  const [edited, setEdited] = useState(false);
  const [whatsapp, setWhatsapp] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const businessRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);

  // Until the visitor types here, the field follows the name typed into the card maker.
  useEffect(() => {
    if (!edited && draft.touched) setBusiness(draft.name);
  }, [draft.name, draft.touched, edited]);

  if (phase !== 'form') {
    return <p className="l2-done">{close('done', { phone })}</p>;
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
    <>
      <form className="l2-form" onSubmit={submit} noValidate>
        <div className="l2-field">
          <label htmlFor="l2-business">{t('business')}</label>
          <div className="l2-input">
            <input
              id="l2-business"
              ref={businessRef}
              value={business}
              onChange={(event) => {
                setEdited(true);
                setBusiness(event.target.value);
              }}
              placeholder={t('businessPlaceholder')}
              autoComplete="organization"
              aria-invalid={error === t('errors.business')}
            />
          </div>
        </div>
        <div className="l2-field">
          <label htmlFor="l2-whatsapp">{t('whatsapp')}</label>
          <div className="l2-input">
            <span aria-hidden="true">{t('calling')}</span>
            <input
              id="l2-whatsapp"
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
        <button type="submit" className="l2-button" disabled={sending}>
          {sending ? t('sending') : t('submit')}
        </button>
        {error ? (
          <p className="l2-form-error" role="alert">
            {error}
          </p>
        ) : null}
      </form>
      <p className="l2-form-fine">{t('fine')}</p>
    </>
  );
}
