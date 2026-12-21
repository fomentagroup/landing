'use client';

import { useTranslations } from 'next-intl';
import { useRef, useState, type FormEvent } from 'react';
import { KINDS, PROVINCES, isPhone, useWaitlist } from '../waitlist';

type Field = 'business' | 'whatsapp' | 'kind' | 'province';

/**
 * The close's reservation: business name, WhatsApp, kind of business and province, posted to the
 * same /api/waitlist as the other two landings, so every page fills one list.
 */
export function L3Form() {
  const t = useTranslations('landing.form');
  const close = useTranslations('landing3.close');
  const { reserve, phase, phone } = useWaitlist();
  const [business, setBusiness] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [kind, setKind] = useState('');
  const [province, setProvince] = useState('');
  const [error, setError] = useState<{ field: Field | null; message: string } | null>(null);
  const [sending, setSending] = useState(false);
  const refs = {
    business: useRef<HTMLInputElement>(null),
    whatsapp: useRef<HTMLInputElement>(null),
    kind: useRef<HTMLSelectElement>(null),
    province: useRef<HTMLSelectElement>(null),
  };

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

  function fail(field: Field, message: string) {
    setError({ field, message });
    refs[field].current?.focus();
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (business.trim().length < 2) return fail('business', t('errors.business'));
    if (!isPhone(whatsapp)) return fail('whatsapp', t('errors.whatsapp'));
    if (!kind) return fail('kind', t('errors.kind'));
    if (!province) return fail('province', t('errors.province'));
    setError(null);
    setSending(true);
    const result = await reserve(business.trim(), whatsapp, { kind, province });
    setSending(false);
    if (result === 'error') setError({ field: null, message: t('errors.network') });
  }

  const invalid = (field: Field) => error?.field === field;

  return (
    <form className="l3-form" onSubmit={submit} noValidate>
      <div className="l3-field">
        <label htmlFor="l3-business">{t('business')}</label>
        <div className="l3-input">
          <input
            id="l3-business"
            ref={refs.business}
            value={business}
            onChange={(event) => setBusiness(event.target.value)}
            placeholder={t('businessPlaceholder')}
            autoComplete="organization"
            aria-invalid={invalid('business')}
          />
        </div>
      </div>
      <div className="l3-field">
        <label htmlFor="l3-whatsapp">{t('whatsapp')}</label>
        <div className="l3-input">
          <span aria-hidden="true">{t('calling')}</span>
          <input
            id="l3-whatsapp"
            ref={refs.whatsapp}
            value={whatsapp}
            onChange={(event) => setWhatsapp(event.target.value)}
            placeholder={t('whatsappPlaceholder')}
            inputMode="tel"
            autoComplete="tel-national"
            aria-invalid={invalid('whatsapp')}
          />
        </div>
      </div>
      <div className="l3-pair">
        <div className="l3-field">
          <label htmlFor="l3-kind">{t('done.kind')}</label>
          <div className="l3-input l3-select">
            <select
              id="l3-kind"
              ref={refs.kind}
              value={kind}
              onChange={(event) => setKind(event.target.value)}
              aria-invalid={invalid('kind')}
              data-empty={kind === ''}
            >
              <option value="" disabled>
                {t('done.provincePlaceholder')}
              </option>
              {KINDS.map((k) => (
                <option key={k} value={k}>
                  {t(`done.kinds.${k}`)}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="l3-field">
          <label htmlFor="l3-province">{t('done.province')}</label>
          <div className="l3-input l3-select">
            <select
              id="l3-province"
              ref={refs.province}
              value={province}
              onChange={(event) => setProvince(event.target.value)}
              autoComplete="address-level1"
              aria-invalid={invalid('province')}
              data-empty={province === ''}
            >
              <option value="" disabled>
                {t('done.provincePlaceholder')}
              </option>
              {PROVINCES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
      <button type="submit" className="l3-btn l3-btn--wide" disabled={sending}>
        {sending ? t('sending') : t('submit')}
      </button>
      {error ? (
        <p className="l3-form-error" role="alert">
          {error.message}
        </p>
      ) : null}
      <p className="l3-form-fine">{t('fine')}</p>
    </form>
  );
}
