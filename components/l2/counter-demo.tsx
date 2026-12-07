'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { CardFace } from './card-face';

const REQUIRED = 10;
const START = 7;
const TODAY = 23;

type Last = { kind: 'added'; index: number } | { kind: 'redeemed' } | null;

/**
 * The hero's live thing: the counter on the left, the customer's phone card on the right. Tap
 * Sumar sello and the card answers; undo it; at ten, redeem and the card starts again.
 * Sample data, labelled as such.
 */
export function CounterDemo() {
  const t = useTranslations('landing2.demo');
  const [filled, setFilled] = useState(START);
  const [last, setLast] = useState<Last>(null);
  const [today, setToday] = useState(TODAY);
  const ready = filled >= REQUIRED;

  function act() {
    if (ready) {
      setFilled(0);
      setLast({ kind: 'redeemed' });
      return;
    }
    setLast({ kind: 'added', index: filled });
    setFilled(filled + 1);
    setToday(today + 1);
  }

  function undo() {
    if (last?.kind !== 'added') return;
    setFilled(filled - 1);
    setToday(today - 1);
    setLast(null);
  }

  return (
    <div className="l2-stage-row" data-ui>
      <div className="ui-panel ui-counter">
        <div className="ui-counter-head">
          <div>
            <strong>{t('counter')}</strong>
            <div className="ui-muted">
              {t('merchant')} · {t('location')}
            </div>
          </div>
          <span className="ui-badge is-grey">{t('sample')}</span>
        </div>

        <div className="ui-field is-focus" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M20 20l-4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <span className="ui-muted">{t('search')}</span>
          <b style={{ marginLeft: 'auto', letterSpacing: '0.06em' }}>4821</b>
        </div>

        <div className="ui-customer">
          <span className="ui-avatar" aria-hidden="true">
            MF
          </span>
          <div className="ui-customer-main">
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
              <strong>{t('customer')}</strong>
              <span className="ui-muted" style={{ fontVariantNumeric: 'tabular-nums' }}>
                {t('progress', { filled, required: REQUIRED })}
              </span>
            </div>
            <div className="ui-track" aria-hidden="true">
              <span style={{ width: `${(filled / REQUIRED) * 100}%` }} />
            </div>
          </div>
        </div>

        <button
          type="button"
          className={`ui-primary ${ready ? 'is-reward' : ''}`}
          style={{ marginTop: 14 }}
          onClick={act}
        >
          {ready ? t('redeem') : t('stamp')}
        </button>

        <div className={`ui-toast ${last ? '' : 'is-empty'}`} role="status">
          {last?.kind === 'added' ? (
            <>
              <span>{t('added')}</span>
              <button type="button" className="ui-ghost" onClick={undo}>
                {t('undo')}
              </button>
            </>
          ) : last?.kind === 'redeemed' ? (
            <span>{t('redeemed')}</span>
          ) : (
            <span>{t('code')}</span>
          )}
        </div>

        <div className="ui-today">
          <span>{t('today')}</span>
          <strong>{t('todayStamps', { count: today })}</strong>
        </div>
      </div>

      <div aria-label={t('phone')} role="group">
        <CardFace
          merchant={t('merchant')}
          reward={t('reward')}
          left={t('left', { count: REQUIRED - filled })}
          filled={filled}
          required={REQUIRED}
          codeLabel={t('show')}
          fresh={last?.kind === 'redeemed' && filled === 0 ? t('fresh') : undefined}
          newest={last?.kind === 'added' ? last.index : null}
        />
      </div>
    </div>
  );
}
