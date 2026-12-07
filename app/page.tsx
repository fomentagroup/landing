import type { Metadata, Viewport } from 'next';
import type { CSSProperties, ReactNode } from 'react';
import { getTranslations } from 'next-intl/server';
import { Bricolage_Grotesque, IBM_Plex_Mono } from 'next/font/google';
import { Mark } from '../components/ornaments';
import { WaitlistProvider } from '../components/waitlist';
import { Landing3Hero, Landing3Static } from '../components/l3/hero';
import { L3Form } from '../components/l3/l3-form';
import { L3Lang } from '../components/l3/l3-lang';
import { L3Motion } from '../components/l3/l3-motion';
import './landing3.css';

// "Bajando al mostrador": the camera descends from a big café's ceiling to its counter, the visitor
// scans the QR on that counter and earns a Stamp, then the page teaches the counter flow and sells
// one thing, a place on the waitlist. Design package: LANDING3.md.

const display = Bricolage_Grotesque({
  subsets: ['latin', 'latin-ext'],
  weight: ['600', '700'],
  variable: '--font-l3-display',
  display: 'swap',
});
const mono = IBM_Plex_Mono({
  subsets: ['latin', 'latin-ext'],
  weight: ['500'],
  variable: '--font-l3-mono',
  display: 'swap',
});

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('landing3.meta');
  return {
    title: t('title'),
    description: t('description'),
    icons: { icon: '/landing3/icon.svg' },
  };
}

export const viewport: Viewport = { themeColor: '#241913' };

type T = Awaited<ReturnType<typeof getTranslations<'landing3'>>>;

const delay = (i: number) => ({ '--i': i }) as CSSProperties;

export default async function Landing3() {
  const t = await getTranslations('landing3');
  return (
    <WaitlistProvider>
      <div className={`l3 ${display.variable} ${mono.variable}`}>
        <L3Motion />
        <a href="#main" className="l3-skip">
          {t('nav.skip')}
        </a>
        <Environment />
        <Nav t={t} />
        <main id="main" tabIndex={-1}>
          <Landing3Hero />
          <Landing3Static />
          <How t={t} />
          <Cards t={t} />
          <Clients t={t} />
          <Faq t={t} />
          <Close t={t} />
        </main>
        <Footer t={t} />
      </div>
    </WaitlistProvider>
  );
}

const MOTES = [
  [8, 22],
  [19, 64],
  [31, 38],
  [43, 78],
  [52, 18],
  [63, 56],
  [74, 30],
  [84, 72],
  [92, 44],
] as const;

/** The one fixed layer behind the page: window light drifting over stone, grain, a few motes. */
function Environment() {
  return (
    <div className="l3-env" aria-hidden="true">
      <div className="l3-env-light" />
      <div className="l3-env-grain" />
      {MOTES.map(([x, y], i) => (
        <span
          key={i}
          className="l3-mote"
          style={{ '--i': i, '--x': `${x}%`, '--y': `${y}%` } as CSSProperties}
        />
      ))}
    </div>
  );
}

function Nav({ t }: { t: T }) {
  const links = [
    ['#como-funciona', t('nav.how')],
    ['#tarjetas', t('nav.cards')],
    ['#clientes', t('nav.clients')],
    ['#preguntas', t('nav.faq')],
  ] as const;
  return (
    <header className="l3-nav">
      <a href="#main" className="l3-nav-mark" aria-label="Fomenta">
        <Mark />
      </a>
      <nav aria-label={t('nav.label')} className="l3-nav-links">
        {links.map(([href, label]) => (
          <a key={href} href={href}>
            {label}
          </a>
        ))}
      </nav>
      <div className="l3-nav-end">
        <L3Lang />
        <a href="#reservar" className="l3-btn l3-btn--small">
          {t('nav.join')}
        </a>
      </div>
    </header>
  );
}

/** A section label: the Fomenta Stamp prints in, then the mono label. */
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

function Slots({
  filled,
  total,
  className,
}: {
  filled: number;
  total: number;
  className?: string;
}) {
  return (
    <ol className={`l3-slots ${className ?? ''}`} aria-hidden="true">
      {Array.from({ length: total }, (_, i) => (
        <li key={i} data-on={i < filled ? '' : undefined} />
      ))}
    </ol>
  );
}

function How({ t }: { t: T }) {
  return (
    <section id="como-funciona" className="l3-section l3-how" aria-labelledby="l3-how-title">
      <div className="l3-wrap">
        <Label>{t('how.label')}</Label>
        <h2 id="l3-how-title" className="l3-title" data-in>
          {t('how.title')}
        </h2>
        <div className="l3-steps" data-track>
          <svg
            className="l3-track"
            viewBox="0 0 1000 24"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path d="M8 12 C 260 2, 420 22, 500 12 S 760 2, 992 12" pathLength={1} />
          </svg>
          <ol className="l3-step-list">
            <li className="l3-step" data-in style={delay(0)}>
              <span className="l3-step-n" aria-hidden="true">
                1
              </span>
              <h3>{t('how.s1Title')}</h3>
              <p>{t('how.s1Body')}</p>
              <div className="l3-frag" aria-hidden="true">
                <div className="l3-frag-phone">
                  <span className="l3-frag-kicker">{t('how.scanCall')}</span>
                  <span className="l3-frag-ask">{t('how.phoneAsk')}</span>
                  <span className="l3-frag-field">
                    <em>+506</em> {t('how.phoneValue')}
                  </span>
                </div>
              </div>
            </li>
            <li className="l3-step" data-in style={delay(1)}>
              <span className="l3-step-n" aria-hidden="true">
                2
              </span>
              <h3>{t('how.s2Title')}</h3>
              <p>{t('how.s2Body')}</p>
              <div className="l3-frag" aria-hidden="true">
                <div className="l3-frag-counter">
                  <span className="l3-frag-field">
                    <em>{t('how.search')}</em> {t('how.code')}
                  </span>
                  <span className="l3-frag-who">{t('how.customer')}</span>
                  <span className="l3-frag-button">{t('how.stamp')}</span>
                  <span className="l3-frag-done">{t('how.stampDone')}</span>
                </div>
              </div>
            </li>
            <li className="l3-step" data-in style={delay(2)}>
              <span className="l3-step-n" aria-hidden="true">
                3
              </span>
              <h3>{t('how.s3Title')}</h3>
              <p>{t('how.s3Body')}</p>
              <div className="l3-frag" aria-hidden="true">
                <div className="l3-frag-reward" style={{ '--brand': '#5b3a26' } as CSSProperties}>
                  <Slots filled={10} total={10} />
                  <span className="l3-frag-ready">{t('how.ready')}</span>
                  <span className="l3-frag-button l3-frag-button--light">{t('how.redeem')}</span>
                </div>
              </div>
            </li>
          </ol>
        </div>
      </div>
    </section>
  );
}

function Cards({ t }: { t: T }) {
  const cards = [
    {
      key: 'bakery',
      src: '/landing3/l3-panaderia.webp',
      brand: '#c98f1d',
      ink: '#1c1406',
      filled: 6,
      total: 10,
    },
    {
      key: 'barber',
      src: '/landing3/l3-barberia.webp',
      brand: '#171514',
      ink: '#f3ede2',
      filled: 4,
      total: 6,
    },
    {
      key: 'soda',
      src: '/landing3/l3-soda.webp',
      brand: '#5b3a26',
      ink: '#f6efe6',
      filled: 9,
      total: 10,
    },
  ] as const;
  return (
    <section id="tarjetas" className="l3-section l3-cards" aria-labelledby="l3-cards-title">
      <div className="l3-wrap">
        <div className="l3-cards-head">
          <Label>{t('cards.label')}</Label>
          <h2 id="l3-cards-title" className="l3-title" data-in>
            {t('cards.title')}
          </h2>
          <p className="l3-lede" data-in>
            {t('cards.lede')}
          </p>
        </div>
        <ul className="l3-gallery">
          {cards.map((card, i) => (
            <li key={card.key} className="l3-shot" data-in style={delay(i)}>
              <figure>
                <div className="l3-shot-photo">
                  <img
                    src={card.src}
                    alt={t(`cards.${card.key}.alt`)}
                    loading="lazy"
                    decoding="async"
                    width={1200}
                    height={1490}
                  />
                </div>
                <div
                  className="l3-mini-card"
                  style={{ '--brand': card.brand, '--brand-ink': card.ink } as CSSProperties}
                >
                  <strong>{t(`cards.${card.key}.name`)}</strong>
                  <Slots filled={card.filled} total={card.total} />
                  <span className="l3-mini-reward">{t(`cards.${card.key}.reward`)}</span>
                  <span className="l3-mini-count">
                    {t('cards.progress', { filled: card.filled, required: card.total })}
                  </span>
                </div>
                <figcaption className="l3-shot-kind">{t(`cards.${card.key}.kind`)}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Clients({ t }: { t: T }) {
  const rows = [
    {
      name: t('clients.rowA'),
      last: t('clients.rowALast'),
      status: t('clients.rowAStatus'),
      filled: 8,
      tone: 'near',
    },
    {
      name: t('clients.rowB'),
      last: t('clients.rowBLast'),
      status: t('clients.rowBStatus'),
      filled: 5,
      tone: 'often',
    },
    {
      name: t('clients.rowC'),
      last: t('clients.rowCLast'),
      status: t('clients.rowCStatus'),
      filled: 3,
      tone: 'gone',
    },
  ] as const;
  return (
    <section id="clientes" className="l3-section l3-clients" aria-labelledby="l3-clients-title">
      <div className="l3-wrap l3-clients-grid">
        <div className="l3-clients-copy">
          <Label tone="light">{t('clients.label')}</Label>
          <h2 id="l3-clients-title" className="l3-title" data-in>
            {t('clients.title')}
          </h2>
          <p className="l3-lede" data-in>
            {t('clients.body')}
          </p>
        </div>
        <div className="l3-list" data-in aria-hidden="true">
          <div className="l3-list-head">
            <span>{t('clients.head')}</span>
            <span className="l3-list-sample">{t('clients.sample')}</span>
          </div>
          <div className="l3-list-cols">
            <span />
            <span>{t('clients.stamps')}</span>
            <span>{t('clients.lastVisit')}</span>
          </div>
          {rows.map((row, i) => (
            <div key={row.name} className="l3-row" data-tone={row.tone} style={delay(i)}>
              <span className="l3-row-who">
                <i>{row.name.slice(0, 1)}</i>
                {row.name}
              </span>
              <span className="l3-row-stamps">
                <b style={{ '--fill': row.filled / 10 } as CSSProperties} />
                {row.filled}/10
              </span>
              <span className="l3-row-last">{row.last}</span>
              <span className="l3-row-status">{row.status}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Faq({ t }: { t: T }) {
  const keys = ['app', 'lost', 'counter', 'fake', 'reward', 'price'] as const;
  return (
    <section id="preguntas" className="l3-section l3-faq" aria-labelledby="l3-faq-title">
      <div className="l3-wrap l3-faq-grid">
        <div className="l3-faq-head">
          <Label>{t('faq.label')}</Label>
          <h2 id="l3-faq-title" className="l3-title" data-in>
            {t('faq.title')}
          </h2>
        </div>
        <div className="l3-faq-list">
          {keys.map((key, i) => (
            <details key={key} className="l3-q" data-in style={delay(i)}>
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

function Close({ t }: { t: T }) {
  return (
    <section id="reservar" className="l3-close" aria-labelledby="l3-close-title">
      <div className="l3-close-photo" aria-hidden="true">
        <img
          src="/landing3/hero-ending.webp"
          alt=""
          loading="lazy"
          decoding="async"
          width={1928}
          height={1072}
        />
      </div>
      <div className="l3-wrap l3-close-grid">
        <div className="l3-close-panel" data-in>
          <Label>{t('close.label')}</Label>
          <h2 id="l3-close-title" className="l3-title">
            {t('close.title')}
          </h2>
          <p className="l3-lede">{t('close.body')}</p>
          <L3Form />
        </div>
      </div>
    </section>
  );
}

function Footer({ t }: { t: T }) {
  return (
    <footer className="l3-footer">
      <div className="l3-wrap l3-footer-grid">
        <div className="l3-footer-brand">
          <Mark />
          <span>{t('footer.what')}</span>
        </div>
        <nav className="l3-footer-links" aria-label="Fomenta">
          <a href="/">{t('footer.classic')}</a>
          <a href="/landing2">{t('footer.product')}</a>
        </nav>
        <div className="l3-footer-end">
          <L3Lang />
          <span>{t('footer.made', { year: new Date().getFullYear() })}</span>
        </div>
      </div>
    </footer>
  );
}
