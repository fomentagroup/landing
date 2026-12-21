'use client';

import { useTranslations } from 'next-intl';
import { useRef, useState, type FormEvent } from 'react';
import { digits, isPhone } from '../waitlist';

type Field = 'name' | 'whatsapp';

/** Step one of the Promoter waitlist: a name and a WhatsApp number reserve the place. */
export function PromoterForm() {
  const t = useTranslations('promoters.form');
  const close = useTranslations('promoters.close');
  const [name, setName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [error, setError] = useState<{ field: Field | null; message: string } | null>(null);
  const [sending, setSending] = useState(false);
  const [phone, setPhone] = useState<string | null>(null);
  const refs = { name: useRef<HTMLInputElement>(null), whatsapp: useRef<HTMLInputElement>(null) };

  if (phone) {
    return (
      <div className="l3-done" role="status">
        <svg viewBox="0 0 28 20" aria-hidden="true">
          <circle cx="9" cy="10" r="8" />
          <circle cx="19" cy="10" r="7" fill="none" strokeWidth="2" />
        </svg>
        <p>
          {close('doneTitle')} {close('doneBody', { phone })}
        </p>
      </div>
    );
  }

  function fail(field: Field, message: string) {
    setError({ field, message });
    refs[field].current?.focus();
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (name.trim().length < 2) return fail('name', t('errors.name'));
    if (!isPhone(whatsapp)) return fail('whatsapp', t('errors.whatsapp'));
    setError(null);
    setSending(true);
    const response = await fetch('/api/promotores', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: name.trim(), whatsapp }),
    }).catch(() => null);
    setSending(false);
    if (!response?.ok) return setError({ field: null, message: t('errors.network') });
    const d = digits(whatsapp);
    setPhone(`+506 ${d.slice(0, 4)} ${d.slice(4)}`);
  }

  const invalid = (field: Field) =>
    error?.field === field
      ? ({ 'aria-invalid': true, 'aria-describedby': 'pr-form-error' } as const)
      : {};

  return (
    <form className="l3-form" onSubmit={submit} noValidate>
      <div className="l3-field">
        <label htmlFor="pr-name">{t('name')}</label>
        <div className="l3-input">
          <input
            id="pr-name"
            ref={refs.name}
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder={t('namePlaceholder')}
            autoComplete="name"
            maxLength={120}
            {...invalid('name')}
          />
        </div>
      </div>
      <div className="l3-field">
        <label htmlFor="pr-whatsapp">{t('whatsapp')}</label>
        <div className="l3-input">
          <span aria-hidden="true">+506</span>
          <input
            id="pr-whatsapp"
            ref={refs.whatsapp}
            value={whatsapp}
            onChange={(event) => setWhatsapp(event.target.value)}
            placeholder={t('whatsappPlaceholder')}
            inputMode="tel"
            autoComplete="tel-national"
            {...invalid('whatsapp')}
          />
        </div>
      </div>
      {error ? (
        <p id="pr-form-error" className="l3-form-error" role="alert">
          {error.message}
        </p>
      ) : null}
      <button type="submit" className="l3-btn l3-btn--wide" disabled={sending}>
        {sending ? t('sending') : t('submit')}
      </button>
      <p className="l3-form-fine">{t('fine')}</p>
    </form>
  );
}
