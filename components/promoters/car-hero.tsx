'use client';

import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useRef, useState, type CSSProperties, type Ref } from 'react';
import { BRANDS, brandOf, type BrandKey } from './brands';
import { DecalFace } from './decal';

/**
 * The still hero of /promotores: a parked car whose decal is live. The white protective paper peels
 * off when the car comes into view, the chips change the Merchant on the decal, and tapping the QR
 * plays how a Scan becomes Earnings. Design package: PROMOTORES.md, sections 4, 7 and 8.
 */

type Step = 'idle' | 'scanning' | 'opened' | 'valid' | 'client' | 'earned';
/** When each step starts, in milliseconds from the tap. */
const TIMELINE: [Step, number][] = [
  ['opened', 1150],
  ['valid', 2400],
  ['client', 3900],
  ['earned', 5000],
];

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function useDecalScan() {
  const [step, setStep] = useState<Step>('idle');
  const timers = useRef<number[]>([]);
  const clear = useCallback(() => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
  }, []);
  useEffect(() => clear, [clear]);

  const start = useCallback(() => {
    clear();
    if (reducedMotion()) {
      setStep('earned');
      return;
    }
    setStep('scanning');
    timers.current = TIMELINE.map(([next, at]) => window.setTimeout(() => setStep(next), at));
  }, [clear]);
  const reset = useCallback(() => {
    clear();
    setStep('idle');
  }, [clear]);
  return { step, start, reset };
}

/** The layer coming off the decal: the protective paper first, then each previous Merchant. */
type Peel = { id: number; layer: 'paper' | BrandKey; running: boolean };

export function CarHero() {
  const t = useTranslations('promoters');
  const { step, start, reset } = useDecalScan();
  const [brand, setBrand] = useState<BrandKey>('cafe');
  const [peel, setPeel] = useState<Peel | null>({ id: 0, layer: 'paper', running: false });
  const sceneRef = useRef<HTMLDivElement>(null);
  const phoneRef = useRef<HTMLDivElement>(null);

  // The paper comes off once, when half the picture is in view.
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        setPeel((now) => {
          if (now?.layer !== 'paper') return now;
          return reducedMotion() ? null : { ...now, running: true };
        });
      },
      { threshold: 0.5 },
    );
    io.observe(scene);
    return () => io.disconnect();
  }, []);

  // Once the phone has opened to its full height, bring all of it on screen.
  const open = step !== 'idle';
  useEffect(() => {
    if (!open) return;
    phoneRef.current?.scrollIntoView({
      block: 'nearest',
      behavior: reducedMotion() ? 'auto' : 'smooth',
    });
  }, [open]);

  function choose(next: BrandKey) {
    if (next === brand) return;
    reset();
    setPeel((now) =>
      reducedMotion() ? null : { id: (now?.id ?? 0) + 1, layer: brand, running: true },
    );
    setBrand(next);
  }

  return (
    <section className="pr-hero" aria-labelledby="pr-title">
      <div className="pr-hero-grid">
        <div className="pr-hero-copy">
          <p className="l3-kicker">{t('hero.kicker')}</p>
          <h1 id="pr-title" className="pr-hero-title">
            {t('hero.title')}
          </h1>
          <p className="pr-hero-body">{t('hero.body')}</p>
          <a href="#reservar" className="l3-btn pr-hero-cta">
            {t('hero.cta')}
          </a>
        </div>

        <div className="pr-hero-play">
          <div ref={sceneRef} className="pr-scene" data-step={step}>
            <img
              src="/promotores/hero-still.webp"
              alt={t('hero.alt')}
              width={800}
              height={1000}
              decoding="async"
              fetchPriority="high"
            />
            <div className="pr-decal">
              <DecalFace brand={brand} />
              {peel ? (
                <div
                  key={peel.id}
                  className="pr-peel"
                  data-layer={peel.layer === 'paper' ? 'paper' : 'decal'}
                  data-running={peel.running}
                  aria-hidden="true"
                >
                  <div
                    className="pr-peel-sheet"
                    onAnimationEnd={() => setPeel((now) => (now?.id === peel.id ? null : now))}
                  >
                    {peel.layer === 'paper' ? null : <DecalFace brand={peel.layer} />}
                  </div>
                  <div className="pr-peel-fold">
                    <i />
                  </div>
                </div>
              ) : null}
              <button
                type="button"
                className="pr-decal-hit"
                onClick={start}
                aria-label={t('decal.qrLabel', { merchant: t(`brands.${brand}`) })}
              />
              <span className="pr-tap" aria-hidden="true">
                {t('decal.tap')}
              </span>
            </div>
          </div>

          <fieldset className="pr-chips">
            <legend>{t('brands.label')}</legend>
            {BRANDS.map((b) => (
              <label key={b.key} className="pr-chip">
                <input
                  type="radio"
                  name="pr-brand"
                  value={b.key}
                  checked={brand === b.key}
                  onChange={() => choose(b.key)}
                />
                <i style={{ background: b.brand }} aria-hidden="true" />
                {t(`brands.${b.key}`)}
              </label>
            ))}
          </fieldset>

          <Phone ref={phoneRef} step={step} brand={brand} onAgain={start} />
        </div>
      </div>
    </section>
  );
}

/** One phone, two sides: first whoever scans, then the Promoter. No amounts are ever shown. */
function Phone({
  ref,
  step,
  brand: key,
  onAgain,
}: {
  ref: Ref<HTMLDivElement>;
  step: Step;
  brand: BrandKey;
  onAgain: () => void;
}) {
  const t = useTranslations('promoters');
  const brand = brandOf(key);
  const earned = step === 'earned';
  const converted = step === 'client' || earned;
  const mine = step === 'valid' || converted;
  return (
    <div
      ref={ref}
      className="pr-phone"
      data-step={step}
      role="group"
      aria-label={t('scan.group')}
      style={{ '--brand': brand.brand, '--brand-ink': brand.ink } as CSSProperties}
    >
      {step === 'idle' ? (
        <p className="pr-phone-hint">{t('scan.hint')}</p>
      ) : (
        <p className="pr-phone-head">
          <span>{mine ? t('scan.yours') : t('scan.theirs')}</span>
          <span className="pr-sample">{t('scan.sample')}</span>
        </p>
      )}
      {step === 'scanning' ? (
        <div className="pr-finder">
          <span className="pr-finder-box" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
            <b />
          </span>
          {t('scan.scanning')}
        </div>
      ) : null}
      {step === 'opened' ? (
        <div className="pr-card">
          <strong>{t(`brands.${key}`)}</strong>
          <span className="pr-card-open">{t('scan.open')}</span>
        </div>
      ) : null}
      {mine ? (
        <div className="pr-mine">
          <strong className="pr-mine-name">
            <i aria-hidden="true" />
            {t(`brands.${key}`)}
          </strong>
          <ul>
            <li data-on="">
              <Tick />
              <span>{t('scan.valid')}</span>
            </li>
            <li data-on={converted ? '' : undefined} aria-hidden={!converted}>
              <Tick />
              <span>
                <small>{t('scan.later')}</small>
                {t('scan.client')}
              </span>
            </li>
          </ul>
          <p className="pr-mine-total" data-on={earned ? '' : undefined}>
            <span>{t('scan.earned')}</span>
            <button type="button" onClick={onAgain}>
              {t('scan.again')}
            </button>
          </p>
        </div>
      ) : null}
      <p className="l3-sr" role="status">
        {earned
          ? `${t('scan.valid')}. ${t('scan.later')}, ${t('scan.client')}. ${t('scan.earned')}.`
          : ''}
      </p>
    </div>
  );
}

function Tick() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="11" />
      <path d="M7 12.5l3.4 3.4L17.2 9" />
    </svg>
  );
}
