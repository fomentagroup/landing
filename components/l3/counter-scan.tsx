'use client';

import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { QR_PATH, QR_SIZE } from './qr-path';

/**
 * The one interactive moment of /landing3: the visitor plays the customer at the counter. Tapping
 * the QR on the counter card opens the card on a phone, then the till adds the Stamp, the way the
 * real counter flow works (the customer scans, the staff taps Sumar sello).
 */

export type ScanStep = 'idle' | 'scanning' | 'card' | 'stamped';
export interface Scan {
  step: ScanStep;
  start: () => void;
  reset: () => void;
}

const REQUIRED = 10;
const BEFORE = 7;

export function useScan(): Scan {
  const [step, setStep] = useState<ScanStep>('idle');
  const timers = useRef<number[]>([]);
  const clear = useCallback(() => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
  }, []);
  useEffect(() => clear, [clear]);

  const start = useCallback(() => {
    clear();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setStep('stamped');
      return;
    }
    setStep('scanning');
    timers.current.push(window.setTimeout(() => setStep('card'), 1150));
    timers.current.push(window.setTimeout(() => setStep('stamped'), 2500));
  }, [clear]);

  const reset = useCallback(() => {
    clear();
    setStep('idle');
  }, [clear]);

  return { step, start, reset };
}

/** The counter card: the real QR printed onto the blank card in the footage, plus the tap cue. */
export function QrCard({
  scan,
  armed,
  className,
}: {
  scan: Scan;
  armed: boolean;
  className?: string;
}) {
  const t = useTranslations('landing3.scan');
  return (
    <div className={`l3-cardface ${className ?? ''}`} data-step={scan.step}>
      <button
        type="button"
        className="l3-qr"
        onClick={scan.start}
        aria-label={t('qrLabel')}
        tabIndex={armed ? 0 : -1}
        aria-hidden={armed ? undefined : true}
      >
        <svg
          viewBox={`-1 -1 ${QR_SIZE + 2} ${QR_SIZE + 2}`}
          shapeRendering="crispEdges"
          aria-hidden="true"
          focusable="false"
        >
          <path d={QR_PATH} />
        </svg>
      </button>
      <span className="l3-cardface-mark" aria-hidden="true">
        <svg viewBox="0 0 28 20">
          <circle cx="9" cy="10" r="8" />
          <circle cx="19" cy="10" r="7" fill="none" strokeWidth="2" />
        </svg>
        Fomenta
      </span>
      <span className="l3-tap" aria-hidden="true">
        {t('tap')}
      </span>
    </div>
  );
}

/** The customer's phone: the viewfinder, then the card in the Merchant's colour, then the Stamp. */
export function ScanPhone({ scan, placement }: { scan: Scan; placement: 'stage' | 'static' }) {
  const t = useTranslations('landing3.scan');
  const { step } = scan;
  const filled = step === 'stamped' ? BEFORE + 1 : BEFORE;
  const open = step !== 'idle';
  return (
    <div
      className={`l3-phone l3-phone--${placement}`}
      data-step={step}
      data-open={open}
      aria-label={t('phone')}
      role="group"
    >
      <div className="l3-phone-screen">
        {placement === 'static' ? (
          <p className="l3-phone-hint" aria-hidden={open}>
            {t('hint')}
          </p>
        ) : null}
        <div className="l3-viewfinder" aria-hidden="true">
          <span className="l3-viewfinder-box">
            <i />
            <i />
            <i />
            <i />
            <b />
          </span>
          <span className="l3-viewfinder-label">{t('scanning')}</span>
        </div>
        <div className="l3-wallet" aria-hidden={step === 'idle' || step === 'scanning'}>
          <div className="l3-wallet-card" style={{ '--brand': '#5b3a26' } as CSSProperties}>
            <span className="l3-wallet-sample">{t('sample')}</span>
            <strong className="l3-wallet-name">{t('merchant')}</strong>
            <ol className="l3-slots" aria-hidden="true">
              {Array.from({ length: REQUIRED }, (_, index) => (
                <li
                  key={index}
                  data-on={index < filled ? '' : undefined}
                  data-new={step === 'stamped' && index === BEFORE ? '' : undefined}
                />
              ))}
            </ol>
            <span className="l3-wallet-progress">
              {t('progress', { filled, required: REQUIRED })}
            </span>
          </div>
          <p className="l3-wallet-note" role="status" aria-live="polite">
            {step === 'stamped' ? t('added') : step === 'card' ? t('counter') : ''}
          </p>
          <p className="l3-wallet-left">{t('left', { count: REQUIRED - filled })}</p>
          <button
            type="button"
            className="l3-wallet-again"
            onClick={scan.start}
            tabIndex={step === 'stamped' ? 0 : -1}
          >
            {t('again')}
          </button>
        </div>
      </div>
    </div>
  );
}
