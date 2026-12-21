'use client';

import { useTranslations } from 'next-intl';
import { createContext, useContext, useId, useState, type FormEvent, type ReactNode } from 'react';

/**
 * The funnel: business name and WhatsApp reserve the place (step one, in the note's signature
 * line and again at the close), then three optional details. Both forms share one state, so a
 * place reserved at the top shows as reserved at the bottom.
 */

type Phase = 'form' | 'details' | 'thanks';
interface Waitlist {
  phase: Phase;
  id: string | null;
  phone: string;
  reserve: (
    business: string,
    whatsapp: string,
    details?: { kind: string; province: string },
  ) => Promise<'ok' | 'error'>;
  complete: (details: Record<string, string> | null) => Promise<void>;
}

const WaitlistContext = createContext<Waitlist | null>(null);

export function WaitlistProvider({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState<Phase>('form');
  const [id, setId] = useState<string | null>(null);
  const [phone, setPhone] = useState('');

  async function reserve(
    business: string,
    whatsapp: string,
    details?: { kind: string; province: string },
  ) {
    try {
      const response = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ business, whatsapp, ...details }),
      });
      if (!response.ok) return 'error';
      const body = (await response.json()) as { id: string };
      setId(body.id);
      setPhone(formatPhone(whatsapp));
      setPhase('details');
      return 'ok';
    } catch {
      return 'error';
    }
  }

  async function complete(details: Record<string, string> | null) {
    if (details && id) {
      await fetch('/api/waitlist', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, ...details }),
      }).catch(() => undefined);
    }
    setPhase('thanks');
  }

  return (
    <WaitlistContext.Provider value={{ phase, id, phone, reserve, complete }}>
      {children}
    </WaitlistContext.Provider>
  );
}

export function useWaitlist() {
  const value = useContext(WaitlistContext);
  if (!value) throw new Error('WaitlistForm needs a WaitlistProvider');
  return value;
}

export function digits(value: string) {
  return value.replace(/\D/g, '').replace(/^506(?=\d{8}$)/, '');
}
/** Costa Rican numbers: 8 digits, mobiles and landlines start 2, 4, 5, 6, 7 or 8. */
export function isPhone(value: string) {
  return /^[245678]\d{7}$/.test(digits(value));
}
function formatPhone(value: string) {
  const d = digits(value);
  return `+506 ${d.slice(0, 4)} ${d.slice(4)}`;
}

export const PROVINCES = [
  'San José',
  'Alajuela',
  'Cartago',
  'Heredia',
  'Guanacaste',
  'Puntarenas',
  'Limón',
];
export const KINDS = ['soda', 'cafe', 'bakery', 'beauty', 'shop', 'other'] as const;
const LOCATIONS = ['one', 'few', 'many'] as const;

export function WaitlistForm({
  tone = 'paper',
  layout = 'line',
}: {
  tone?: 'paper' | 'deep';
  layout?: 'line' | 'stack';
}) {
  const { phase } = useWaitlist();
  if (phase === 'form') return <ReserveForm tone={tone} layout={layout} />;
  if (phase === 'details') return <DetailsForm tone={tone} />;
  return <Thanks tone={tone} />;
}

const tones = {
  paper: {
    label: 'text-ink-deep',
    field:
      'border-ink/45 bg-paper-3 text-ink-deep placeholder:text-ink-soft/70 hover:border-ink focus-within:border-ink',
    fine: 'text-ink-soft',
    error: 'text-vermilion-deep',
    chip: 'border-ink/40 text-ink-deep hover:border-ink data-[on=true]:border-ink data-[on=true]:bg-ink data-[on=true]:text-paper',
    ghost: 'text-ink-soft hover:text-ink-deep',
  },
  deep: {
    label: 'text-on-deep',
    field:
      'border-on-deep-2/50 bg-ink-deep text-on-deep placeholder:text-on-deep-2/60 hover:border-on-deep focus-within:border-on-deep',
    fine: 'text-on-deep-2',
    error: 'text-[#ffb4a6]',
    chip: 'border-on-deep-2/50 text-on-deep hover:border-on-deep data-[on=true]:border-on-deep data-[on=true]:bg-on-deep data-[on=true]:text-ink-deep',
    ghost: 'text-on-deep-2 hover:text-on-deep',
  },
};

function ReserveForm({ tone, layout }: { tone: 'paper' | 'deep'; layout: 'line' | 'stack' }) {
  const t = useTranslations('landing.form');
  const { reserve } = useWaitlist();
  const uid = useId();
  const [business, setBusiness] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [errors, setErrors] = useState<{ business?: string; whatsapp?: string; form?: string }>({});
  const [sending, setSending] = useState(false);
  const c = tones[tone];

  async function submit(event: FormEvent) {
    event.preventDefault();
    const next = {
      business: business.trim().length < 2 ? t('errors.business') : undefined,
      whatsapp: isPhone(whatsapp) ? undefined : t('errors.whatsapp'),
    };
    setErrors(next);
    if (next.business || next.whatsapp) {
      document.getElementById(next.business ? `${uid}-b` : `${uid}-w`)?.focus();
      return;
    }
    setSending(true);
    const result = await reserve(business.trim(), whatsapp);
    setSending(false);
    if (result === 'error') setErrors({ form: t('errors.network') });
  }

  const row = layout === 'line' ? 'md:grid-cols-[1.2fr_1fr_auto] md:items-start' : '';

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-2">
      <div className={`grid gap-3 ${row}`}>
        <label className="flex flex-col gap-1.5">
          <span className={`text-sm font-medium ${c.label}`}>{t('business')}</span>
          <span
            className={`flex h-12 items-center rounded-[4px] border px-3.5 transition-colors ${c.field}`}
          >
            <input
              id={`${uid}-b`}
              name="business"
              autoComplete="organization"
              value={business}
              onChange={(e) => setBusiness(e.target.value)}
              placeholder={t('businessPlaceholder')}
              aria-invalid={Boolean(errors.business)}
              aria-describedby={errors.business ? `${uid}-be` : undefined}
              className="h-full w-full min-w-0 bg-transparent text-base outline-none placeholder:text-current placeholder:opacity-55"
            />
          </span>
          {errors.business ? (
            <span id={`${uid}-be`} className={`text-sm ${c.error}`}>
              {errors.business}
            </span>
          ) : null}
        </label>
        <label className="flex flex-col gap-1.5">
          <span className={`text-sm font-medium ${c.label}`} id={`${uid}-wl`}>
            {t('whatsapp')}
          </span>
          <span
            className={`flex h-12 items-center gap-2 rounded-[4px] border px-3.5 transition-colors ${c.field}`}
          >
            <span className={`serial text-sm ${tone === 'deep' ? 'text-[#ff8a73]' : ''}`}>
              {t('calling')}
            </span>
            <input
              id={`${uid}-w`}
              name="whatsapp"
              type="tel"
              inputMode="tel"
              autoComplete="tel-national"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder={t('whatsappPlaceholder')}
              aria-labelledby={`${uid}-wl`}
              aria-invalid={Boolean(errors.whatsapp)}
              aria-describedby={errors.whatsapp ? `${uid}-we` : undefined}
              className="h-full w-full min-w-0 bg-transparent text-base tabular-nums outline-none placeholder:text-current placeholder:opacity-55"
            />
          </span>
          {errors.whatsapp ? (
            <span id={`${uid}-we`} className={`text-sm ${c.error}`}>
              {errors.whatsapp}
            </span>
          ) : null}
        </label>
        <div className={`flex flex-col gap-1.5 ${layout === 'line' ? 'md:pt-[26px]' : 'pt-1'}`}>
          <button
            type="submit"
            disabled={sending}
            className="h-12 whitespace-nowrap rounded-[4px] bg-vermilion px-6 text-base font-semibold text-white shadow-[0_1px_0_var(--vermilion-deep),0_6px_16px_-8px_rgb(158_38_20/0.7)] transition-[transform,background-color] duration-150 ease-[var(--ease-out)] hover:bg-vermilion-deep active:scale-[0.97] disabled:cursor-progress disabled:opacity-70"
          >
            {sending ? t('sending') : t('submit')}
          </button>
        </div>
      </div>
      <p
        className={`text-sm ${errors.form ? c.error : c.fine}`}
        role={errors.form ? 'alert' : undefined}
      >
        {errors.form ?? t('fine')}
      </p>
    </form>
  );
}

function DetailsForm({ tone }: { tone: 'paper' | 'deep' }) {
  const t = useTranslations('landing.form.done');
  const { phone, complete } = useWaitlist();
  const [kind, setKind] = useState<string>('');
  const [province, setProvince] = useState('');
  const [locations, setLocations] = useState<string>('');
  const c = tones[tone];

  function submit(event: FormEvent) {
    event.preventDefault();
    void complete({ kind, province, locations });
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4" aria-live="polite">
      <div>
        <p className={`display text-2xl ${tone === 'deep' ? 'text-on-deep' : 'text-ink'}`}>
          {t('title')}
        </p>
        <p className={`mt-1 text-sm ${c.fine}`}>{t('body', { phone })}</p>
      </div>
      <p className={`text-sm font-medium ${c.label}`}>{t('more')}</p>
      <fieldset className="flex flex-col gap-2">
        <legend className={`mb-2 text-sm ${c.label}`}>{t('kind')}</legend>
        <div className="flex flex-wrap gap-2">
          {KINDS.map((value) => (
            <button
              key={value}
              type="button"
              data-on={kind === value}
              aria-pressed={kind === value}
              onClick={() => setKind(value)}
              className={`h-10 rounded-full border px-4 text-sm font-medium transition-colors ${c.chip}`}
            >
              {t(`kinds.${value}`)}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5">
          <span className={`text-sm ${c.label}`}>{t('province')}</span>
          <span className={`flex h-12 items-center rounded-[4px] border px-3 ${c.field}`}>
            <select
              value={province}
              onChange={(e) => setProvince(e.target.value)}
              className="h-full w-full bg-transparent text-base outline-none"
            >
              <option value="">{t('provincePlaceholder')}</option>
              {PROVINCES.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </span>
        </label>
        <fieldset className="flex flex-col gap-1.5">
          <legend className={`mb-1.5 text-sm ${c.label}`}>{t('locations')}</legend>
          <div className="flex gap-2">
            {LOCATIONS.map((value) => (
              <button
                key={value}
                type="button"
                data-on={locations === value}
                aria-pressed={locations === value}
                onClick={() => setLocations(value)}
                className={`h-12 flex-1 rounded-[4px] border px-3 text-sm font-medium tabular-nums transition-colors ${c.chip}`}
              >
                {t(`locationsOptions.${value}`)}
              </button>
            ))}
          </div>
        </fieldset>
      </div>
      <div className="flex items-center gap-4">
        <button
          type="submit"
          className="h-12 rounded-[4px] bg-vermilion px-6 text-base font-semibold text-white transition-[transform,background-color] duration-150 ease-[var(--ease-out)] hover:bg-vermilion-deep active:scale-[0.97]"
        >
          {t('send')}
        </button>
        <button
          type="button"
          onClick={() => void complete(null)}
          className={`text-sm font-medium underline underline-offset-4 ${c.ghost}`}
        >
          {t('skip')}
        </button>
      </div>
    </form>
  );
}

function Thanks({ tone }: { tone: 'paper' | 'deep' }) {
  const t = useTranslations('landing.form.done');
  const { phone } = useWaitlist();
  return (
    <div className="flex flex-col gap-1" aria-live="polite">
      <p className={`display text-2xl ${tone === 'deep' ? 'text-on-deep' : 'text-ink'}`}>
        {t('title')}
      </p>
      <p className={`text-sm ${tones[tone].fine}`}>
        {t('body', { phone })} {t('thanks')}
      </p>
    </div>
  );
}
