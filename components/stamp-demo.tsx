'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Rosette, Spirograph } from './ornaments';

const REQUIRED = 10;
const START = 3;

/**
 * The note's denomination panel, and the product's mechanism in miniature: a Card of 10 Stamps
 * the visitor fills themself. Sample data, labelled as such.
 */
export function StampDemo() {
  const t = useTranslations('landing.note');
  const [filled, setFilled] = useState(START);
  const [latest, setLatest] = useState<number | null>(null);
  const done = filled >= REQUIRED;

  function stamp() {
    if (done) {
      setFilled(0);
      setLatest(null);
      return;
    }
    setLatest(filled);
    setFilled(filled + 1);
  }

  return (
    <div className="relative flex flex-col gap-4">
      <div className="relative flex items-end justify-between gap-3">
        <Spirograph
          size={200}
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-ink opacity-[0.16]"
        />
        <p className="relative">
          <span className="display block text-[length:clamp(4.5rem,7.4vw,6.5rem)] leading-[0.8] text-ink">
            10
          </span>
          <span className="display mt-1 block text-lg text-ink-soft">{t('denomination')}</span>
        </p>
        <p className="relative mb-1 text-right text-sm leading-snug text-ink-soft">
          <span className="mb-1 inline-block rounded-[3px] border border-ink-line px-1.5 py-px text-xs font-medium text-ink">
            {t('sample')}
          </span>
          <br />
          <span className="font-semibold text-ink-deep">{t('merchant')}</span>
          <br />
          {t('reward')}
        </p>
      </div>

      <div className="relative">
        <ol
          className="grid grid-cols-5 gap-2 sm:gap-2.5"
          aria-label={t('progress', { filled, required: REQUIRED })}
        >
          {Array.from({ length: REQUIRED }, (_, index) => {
            const earned = index < filled;
            return (
              <li
                key={`${index}-${earned && latest === index ? 'new' : 'old'}`}
                className="relative aspect-square"
              >
                <span className="absolute inset-0 rounded-full border border-dashed border-ink/35" />
                <Rosette
                  size={100}
                  lines={earned ? 9 : 5}
                  core={earned}
                  strokeWidth={earned ? 0.9 : 0.5}
                  className={`absolute inset-0 size-full ${earned ? 'text-ochre' : 'text-ink/25'} ${earned && latest === index ? 'stamp-printing' : ''}`}
                />
              </li>
            );
          })}
        </ol>
        {done ? (
          <div
            className="cancel-stamp pointer-events-none absolute left-1/2 top-1/2 grid place-items-center rounded-full border-[3px] border-double border-vermilion bg-paper-3/90 px-6 py-3 text-center text-vermilion shadow-[0_8px_20px_-10px_rgb(6_42_31/0.4)]"
            style={{ transform: 'translate(-50%, -50%) rotate(-14deg)' }}
          >
            <span className="display text-2xl leading-none sm:text-3xl">{t('redeemed')}</span>
            <span className="text-xs font-semibold">{t('redeemedNote')}</span>
          </div>
        ) : null}
      </div>

      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-ink-deep" aria-live="polite">
          {t('left', { count: REQUIRED - filled })}
        </p>
        <button
          type="button"
          onClick={stamp}
          className="shrink-0 rounded-[4px] border border-ink bg-paper-3 px-3.5 py-2 text-sm font-semibold text-ink transition-[transform,background-color] duration-150 ease-[var(--ease-out)] hover:bg-white active:scale-[0.97]"
        >
          {done ? t('reset') : t('stamp')}
        </button>
      </div>
    </div>
  );
}
