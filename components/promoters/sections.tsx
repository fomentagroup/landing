import type { getTranslations } from 'next-intl/server';
import type { CSSProperties, ReactNode } from 'react';
import { brandOf } from './brands';
import { DecalFace } from './decal';
import { Road } from './road';

/**
 * Everything between the hero and the footer of /promotores except the form. Copy and order come
 * from PROMOTORES.md, section 9. No section shows an amount: who pays, and how much, is still open.
 */

type T = Awaited<ReturnType<typeof getTranslations<'promoters'>>>;

const delay = (i: number) => ({ '--i': i }) as CSSProperties;

/** A section label: the Fomenta Stamp prints in, then the mono label, as on the official page. */
function Label({ children, tone }: { children: ReactNode; tone?: 'light' }) {
  return (
    <p className={`l3-label${tone === 'light' ? ' l3-label--light' : ''}`} data-in>
      <svg viewBox="0 0 28 20" aria-hidden="true">
        <circle className="l3-label-fill" cx="9" cy="10" r="8" />
        <circle className="l3-label-ring" cx="19" cy="10" r="7" pathLength={1} />
      </svg>
      {children}
    </p>
  );
}

export function How({ t }: { t: T }) {
  return (
    <section id="como-funciona" className="l3-section pr-how" aria-labelledby="pr-how-title">
      <div className="l3-wrap">
        <Label>{t('how.label')}</Label>
        <h2 id="pr-how-title" className="l3-title" data-in>
          {t('how.title')}
        </h2>
        <Road>
          <ol className="pr-steps">
            <li data-in style={delay(0)}>
              <h3>{t('how.s1Title')}</h3>
              <p>{t('how.s1Body')}</p>
              <div className="pr-frag pr-frag--car" aria-hidden="true">
                <svg viewBox="0 0 220 84">
                  <path d="M8 60V46c0-7 5-11 13-13l27-5C62 12 76 6 98 6h30c20 0 32 8 46 22l26 6c8 2 12 7 12 14v12z" />
                  <path
                    className="pr-glass"
                    d="M60 29c9-10 19-14 36-14h10v14zM114 15h14c13 0 21 4 31 14h-45z"
                  />
                  <circle cx="52" cy="61" r="17" />
                  <circle cx="168" cy="61" r="17" />
                  <circle className="pr-hub" cx="52" cy="61" r="7" />
                  <circle className="pr-hub" cx="168" cy="61" r="7" />
                </svg>
                <span>{t('how.car')}</span>
                <strong>{t('how.review')}</strong>
              </div>
            </li>
            <li data-in style={delay(1)}>
              <h3>{t('how.s2Title')}</h3>
              <p>{t('how.s2Body')}</p>
              <div className="pr-frag pr-frag--list" aria-hidden="true">
                {(['cafe', 'bakery'] as const).map((key) => (
                  <div key={key}>
                    <i style={{ background: brandOf(key).brand }} />
                    <span>{t(`brands.${key}`)}</span>
                    <b data-on={key === 'cafe' ? '' : undefined}>
                      {key === 'cafe' ? t('how.joined') : t('how.joinOne')}
                    </b>
                  </div>
                ))}
              </div>
            </li>
            <li data-in style={delay(2)}>
              <h3>{t('how.s3Title')}</h3>
              <p>{t('how.s3Body')}</p>
              <div className="pr-frag pr-frag--decal" aria-hidden="true">
                <div className="pr-decal-box">
                  <DecalFace brand="cafe" />
                </div>
              </div>
            </li>
          </ol>
        </Road>
      </div>
    </section>
  );
}

export function Earn({ t }: { t: T }) {
  return (
    <section id="como-ganas" className="l3-section pr-earn" aria-labelledby="pr-earn-title">
      <div className="l3-wrap">
        <h2 id="pr-earn-title" className="l3-title" data-in>
          {t('earn.title')}
        </h2>
        <div className="pr-earn-sum">
          <div data-in>
            <h3>{t('earn.scanTitle')}</h3>
            <p>{t('earn.scanBody')}</p>
          </div>
          <svg className="pr-plus" viewBox="0 0 48 48" aria-hidden="true" data-in style={delay(1)}>
            <path d="M20 4h8v16h16v8H28v16h-8V28H4v-8h16z" />
          </svg>
          <div data-in style={delay(2)}>
            <h3>{t('earn.clientTitle')}</h3>
            <p>{t('earn.clientBody')}</p>
          </div>
        </div>
        <p className="pr-earn-close" data-in>
          {t('earn.close')}
        </p>
      </div>
    </section>
  );
}

export function Gallery({ t }: { t: T }) {
  // Where the rear door's panel is on each photograph, in percent of the picture.
  const cars = [
    { key: 'bakery', at: { '--x': '27.9%', '--y': '42.7%', '--w': '40.8%' } },
    { key: 'barber', at: { '--x': '20.0%', '--y': '53.7%', '--w': '36.7%' } },
    { key: 'soda', at: { '--x': '34.0%', '--y': '54.1%', '--w': '36.3%' } },
  ] as const;
  return (
    <section id="marcas" className="l3-section pr-gallery" aria-labelledby="pr-gallery-title">
      <div className="l3-wrap">
        <h2 id="pr-gallery-title" className="l3-title" data-in>
          {t('gallery.title')}
        </h2>
        <p className="l3-lede" data-in>
          {t('gallery.lede')}
        </p>
      </div>
      <ul className="pr-cars">
        {cars.map(({ key, at }, i) => (
          <li key={key} data-in style={delay(i)}>
            <img
              src={`/promotores/car-${key}.webp`}
              alt={t(`gallery.${key}`)}
              width={800}
              height={1000}
              loading="lazy"
              decoding="async"
            />
            <div className="pr-decal-box" style={at as CSSProperties} aria-hidden="true">
              <DecalFace brand={key} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Panel({ t }: { t: T }) {
  const rows = [
    { key: 'cafe', scans: 34, clients: 4, state: 'pending' },
    { key: 'bakery', scans: 21, clients: 2, state: 'confirmed' },
    { key: 'barber', scans: 12, clients: 1, state: 'paid' },
  ] as const;
  return (
    <section id="tu-panel" className="l3-section pr-panel" aria-labelledby="pr-panel-title">
      <div className="l3-wrap pr-panel-grid">
        <div>
          <Label tone="light">{t('panel.label')}</Label>
          <h2 id="pr-panel-title" className="l3-title" data-in>
            {t('panel.title')}
          </h2>
          <p className="l3-lede" data-in>
            {t('panel.body')}
          </p>
        </div>
        <div className="pr-board" data-in>
          <p className="pr-board-head">
            <strong>{t('panel.head')}</strong>
            <span className="pr-sample">{t('scan.sample')}</span>
          </p>
          <ul>
            {rows.map((row) => (
              <li key={row.key}>
                <strong>
                  <i style={{ background: brandOf(row.key).brand }} aria-hidden="true" />
                  {t(`brands.${row.key}`)}
                </strong>
                <dl>
                  <div>
                    <dt>{t('panel.scans')}</dt>
                    <dd>{row.scans}</dd>
                  </div>
                  <div>
                    <dt>{t('panel.clients')}</dt>
                    <dd>{row.clients}</dd>
                  </div>
                  <div>
                    <dt>{t('panel.earnings')}</dt>
                    <dd className="pr-state" data-state={row.state}>
                      {t(`panel.${row.state}`)}
                    </dd>
                  </div>
                </dl>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function Fair({ t }: { t: T }) {
  return (
    <section className="l3-section pr-fair" aria-labelledby="pr-fair-title">
      <div className="l3-wrap">
        <h2 id="pr-fair-title" className="l3-title" data-in>
          {t('fair.title')}
        </h2>
        <div className="pr-fair-grid">
          <div data-in>
            <h3>{t('fair.yes')}</h3>
            <ul>
              <li>{t('fair.yes1')}</li>
              <li>{t('fair.yes2')}</li>
            </ul>
          </div>
          <div data-in style={delay(1)}>
            <h3>{t('fair.no')}</h3>
            <ul>
              <li>{t('fair.no1')}</li>
              <li>{t('fair.no2')}</li>
            </ul>
          </div>
        </div>
        <p className="pr-fair-privacy" data-in>
          {t('fair.privacy')}
        </p>
      </div>
    </section>
  );
}

export function Questions({ t }: { t: T }) {
  const keys = ['amount', 'payer', 'paint', 'several', 'work', 'moto', 'leave'] as const;
  return (
    <section id="preguntas" className="l3-section pr-faq" aria-labelledby="pr-faq-title">
      <div className="l3-wrap l3-faq-grid">
        <div className="l3-faq-head">
          <Label>{t('faq.label')}</Label>
          <h2 id="pr-faq-title" className="l3-title" data-in>
            {t('faq.title')}
          </h2>
        </div>
        <div className="l3-faq-list">
          {keys.map((key) => (
            <details key={key} className="l3-q" data-in>
              <summary>
                <span>{t(`faq.items.${key}.q`)}</span>
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M3 6l5 5 5-5" />
                </svg>
              </summary>
              <p>{t(`faq.items.${key}.a`)}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Merchants({ t }: { t: T }) {
  return (
    <section className="pr-merchants" aria-labelledby="pr-merchants-title">
      <div className="l3-wrap">
        <h2 id="pr-merchants-title">
          {t('merchants.q')} <span>{t('merchants.a')}</span>
        </h2>
        <a href="/">{t('merchants.link')}</a>
      </div>
    </section>
  );
}
