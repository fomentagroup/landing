import type { Metadata } from 'next';
import type { CSSProperties } from 'react';
import { getTranslations } from 'next-intl/server';
import { Mark } from '../../components/ornaments';
import { WaitlistProvider } from '../../components/waitlist';
import { CardFace } from '../../components/l2/card-face';
import { CardMaker } from '../../components/l2/card-maker';
import { CounterDemo } from '../../components/l2/counter-demo';
import { L2Form } from '../../components/l2/l2-form';
import { L2Lang } from '../../components/l2/l2-lang';
import { DraftProvider } from '../../components/l2/l2-state';
import { Motion } from '../../components/l2/motion';
import './landing2.css';

// "The product performs": the counter and the customer's card do their job on the page, then each
// further capability shows up as a cropped piece of the real interface. One job: join the waitlist.

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('landing2.meta');
  return { title: t('title'), description: t('description') };
}

type T = Awaited<ReturnType<typeof getTranslations<'landing2'>>>;

const delay = (i: number) => ({ '--i': i }) as CSSProperties;

export default async function Landing2() {
  const t = await getTranslations('landing2');
  return (
    <WaitlistProvider>
      <DraftProvider initialName="Soda La Esquina">
        <div className="l2">
          <Motion root=".l2" />
          <Nav t={t} />
          <main>
            <Hero t={t} />
            <How t={t} />
            <World t={t} />
            <Maker t={t} />
            <Features t={t} />
            <Faq t={t} />
            <Close t={t} />
          </main>
          <Footer t={t} />
        </div>
      </DraftProvider>
    </WaitlistProvider>
  );
}

function Nav({ t }: { t: T }) {
  const links = [
    ['#como-funciona', t('nav.how')],
    ['#tu-tarjeta', t('nav.card')],
    ['#funciones', t('nav.features')],
    ['#preguntas', t('nav.faq')],
  ] as const;
  return (
    <header className="l2-nav">
      <a href="#" className="text-[var(--ink)]" aria-label="Fomenta">
        <Mark />
      </a>
      <div className="l2-nav-end">
        <nav aria-label={t('nav.label')} className="l2-nav-links">
          {links.map(([href, label]) => (
            <a key={href} href={href} className="l2-link">
              {label}
            </a>
          ))}
        </nav>
        <L2Lang />
        <a href="#reservar" className="l2-button">
          {t('nav.join')}
        </a>
      </div>
    </header>
  );
}

function Hero({ t }: { t: T }) {
  return (
    <section className="l2-hero" aria-labelledby="l2-title">
      <div className="l2-hero-copy">
        <h1 id="l2-title" className="l2-display">
          {t('hero.title')}
        </h1>
        <p className="l2-lede">{t('hero.lede')}</p>
        <div className="l2-hero-actions">
          <a href="#reservar" className="l2-button">
            {t('hero.cta')}
          </a>
          <span className="l2-small l2-muted">{t('hero.note')}</span>
        </div>
      </div>
      <div className="l2-stage">
        <p className="l2-stage-note">{t('hero.try')}</p>
        <CounterDemo />
      </div>
    </section>
  );
}

function How({ t }: { t: T }) {
  const s = (key: string) => t(`how.steps.${key}` as Parameters<T>[0]);
  return (
    <section id="como-funciona" className="l2-section l2-grid">
      <div className="l2-how-col">
        <h2 className="l2-head" data-in>
          {t('how.title')}
        </h2>

        <div className="l2-exchange">
          <h3 data-in>{s('scan.title')}</h3>
          <div className="l2-call" data-in style={delay(1)}>
            <div className="ui-qr" data-ui>
              <QrDrawing />
              <div>
                <strong style={{ fontSize: 16 }}>{t('demo.merchant')}</strong>
                <div className="ui-muted" style={{ marginTop: 4 }}>
                  {s('scan.call')}
                </div>
              </div>
            </div>
          </div>
          <div className="l2-response" data-in style={delay(2)}>
            <div className="ui-panel" data-ui style={{ padding: 18, maxWidth: 380 }}>
              <div style={{ fontWeight: 600 }}>{s('scan.ask')}</div>
              <div className="ui-field is-focus" style={{ marginTop: 10 }}>
                <span className="ui-muted">+506</span>
                <b>{s('scan.phone')}</b>
              </div>
              <div className="ui-toast" style={{ marginTop: 12 }}>
                <span>{s('scan.answer')}</span>
              </div>
            </div>
            <p className="l2-response-note">{s('scan.answerNote')}</p>
          </div>
        </div>

        <div className="l2-exchange">
          <h3 data-in>{s('stamp.title')}</h3>
          <div className="l2-call" data-in style={delay(1)}>
            <div data-ui>
              <div className="ui-field is-focus">
                <span className="ui-muted">{t('demo.search')}</span>
                <b style={{ marginLeft: 'auto', letterSpacing: '0.06em' }}>4821</b>
              </div>
            </div>
          </div>
          <div className="l2-response" data-in style={delay(2)}>
            <div className="ui-panel" data-ui style={{ padding: 14, maxWidth: 440 }}>
              <div className="ui-customer" style={{ marginTop: 0 }}>
                <span className="ui-avatar" aria-hidden="true">
                  MF
                </span>
                <div className="ui-customer-main">
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <strong>{t('demo.customer')}</strong>
                    <span className="ui-badge">{s('stamp.answer')}</span>
                  </div>
                  <div className="ui-track" aria-hidden="true">
                    <span style={{ width: '80%' }} />
                  </div>
                </div>
              </div>
            </div>
            <p className="l2-response-note">{s('stamp.answerNote')}</p>
          </div>
        </div>

        <div className="l2-exchange">
          <h3 data-in>{s('reward.title')}</h3>
          <div className="l2-response-wide" data-in style={{ ...delay(1), marginTop: 24 }}>
            <div
              data-ui
              style={{ display: 'flex', gap: 16, alignItems: 'flex-start', flexWrap: 'wrap' }}
            >
              <CardFace
                merchant={t('demo.merchant')}
                reward={t('demo.reward')}
                left={s('reward.card')}
                filled={10}
                required={10}
                codeLabel={t('demo.show')}
              />
              <div className="ui-panel" style={{ padding: 18, flex: '1 1 300px', maxWidth: 420 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                  <strong>{t('demo.customer')}</strong>
                  <span className="ui-badge">10 / 10</span>
                </div>
                <div className="ui-muted" style={{ marginTop: 4 }}>
                  {s('reward.counter')}
                </div>
                <button
                  type="button"
                  className="ui-primary is-reward"
                  style={{ marginTop: 16 }}
                  tabIndex={-1}
                  aria-hidden="true"
                >
                  {t('demo.redeem')}
                </button>
                <p className="ui-muted" style={{ marginTop: 12 }}>
                  {s('reward.counterNote')}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function World({ t }: { t: T }) {
  const row = [
    ['l2-panaderia', t('world.bakery'), t('world.bakeryAlt')],
    ['l2-barberia', t('world.barber'), t('world.barberAlt')],
    ['l2-cafe', t('world.cafe'), t('world.cafeAlt')],
  ] as const;
  return (
    <section className="l2-section l2-grid" aria-labelledby="l2-world">
      <div className="l2-world-intro">
        <h2 id="l2-world" className="l2-head" data-in>
          {t('world.title')}
        </h2>
        <p data-in style={delay(1)}>
          {t('world.lede')}
        </p>
      </div>
      <figure className="l2-figure l2-world-lead">
        <div className="l2-frame l2-shutter">
          <img
            src="/assets/l2-restaurant.webp"
            alt={t('world.restaurantAlt')}
            width={1600}
            height={900}
            loading="lazy"
          />
        </div>
        <figcaption>{t('world.restaurant')}</figcaption>
      </figure>
      <div className="l2-world-row">
        {row.map(([id, caption, alt], index) => (
          <figure key={id} className="l2-figure" data-in style={delay(index)}>
            <div className="l2-frame">
              <img src={`/assets/${id}.webp`} alt={alt} width={1600} height={2000} loading="lazy" />
            </div>
            <figcaption>{caption}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

function Maker({ t }: { t: T }) {
  return (
    <section id="tu-tarjeta" className="l2-section l2-grid">
      <div className="l2-maker">
        <h2 className="l2-head" data-in>
          {t('card.title')}
        </h2>
        <CardMaker />
      </div>
    </section>
  );
}

function Features({ t }: { t: T }) {
  const u = (key: string) => t(`features.ui.${key}` as Parameters<T>[0]);
  const cells: Array<{ key: string; flip?: boolean; ui: React.ReactNode; right?: boolean }> = [
    {
      key: 'clients',
      ui: (
        <div
          className="ui-panel"
          data-ui
          style={{
            width: 560,
            borderRadius: '12px 0 0 0',
            borderRight: 0,
            borderBottom: 0,
            padding: '14px 0 0',
          }}
        >
          <div style={{ padding: '0 14px 10px', fontWeight: 600 }}>{u('clientsHead')}</div>
          <table className="ui-table">
            <thead>
              <tr>
                <th>{u('clientsHead')}</th>
                <th className="num">{u('stamps')}</th>
                <th>{u('lastVisit')}</th>
                <th />
              </tr>
            </thead>
            <tbody>
              <tr className="is-hover">
                <td>{u('rowA')}</td>
                <td className="num">8 / 10</td>
                <td>{u('rowALast')}</td>
                <td>
                  <span className="ui-badge">{u('rowAStatus')}</span>
                </td>
              </tr>
              <tr>
                <td>{u('rowB')}</td>
                <td className="num">4 / 10</td>
                <td>{u('rowBLast')}</td>
                <td>
                  <span className="ui-badge is-grey">{u('rowBStatus')}</span>
                </td>
              </tr>
              <tr>
                <td>{u('rowC')}</td>
                <td className="num">3 / 10</td>
                <td>{u('rowCLast')}</td>
                <td>
                  <span className="ui-badge is-warn">{u('rowCStatus')}</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      ),
    },
    {
      key: 'referrals',
      right: true,
      ui: (
        <div
          className="ui-panel"
          data-ui
          style={{
            width: 340,
            padding: 18,
            borderRadius: '16px 0 0 16px',
            borderRight: 0,
            marginTop: 28,
          }}
        >
          <div className="ui-badge" style={{ background: '#f3e9e1', color: '#6b3f26' }}>
            Café del Parque
          </div>
          <div style={{ marginTop: 12, fontSize: 17, fontWeight: 700, lineHeight: 1.25 }}>
            {u('invite')}
          </div>
          <div className="ui-muted" style={{ marginTop: 6 }}>
            {u('inviteBody')}
          </div>
          <button
            type="button"
            className="ui-primary"
            style={{ marginTop: 16, height: 48, background: '#6b3f26' }}
            tabIndex={-1}
            aria-hidden="true"
          >
            {u('inviteAction')}
          </button>
        </div>
      ),
    },
    {
      key: 'profit',
      ui: (
        <div
          className="ui-panel"
          data-ui
          style={{
            width: 460,
            padding: '16px 0 0',
            borderRadius: '12px 0 0 0',
            borderRight: 0,
            borderBottom: 0,
          }}
        >
          <div style={{ padding: '0 16px 6px', display: 'flex', justifyContent: 'space-between' }}>
            <strong>{u('profitHead')}</strong>
            <span className="ui-muted">Soda La Esquina</span>
          </div>
          <table className="ui-table">
            <tbody>
              {[
                [u('revenue'), '₡1 284 500', 'observed'],
                [u('margin'), '₡513 800', 'estimated'],
                [u('rewardCost'), '−₡62 400', 'observed'],
                [u('referralCost'), '−₡18 000', 'observed'],
                [u('contribution'), '₡433 400', 'estimated'],
              ].map(([label, value, basis], index) => (
                <tr key={label} className={index === 4 ? 'is-hover' : undefined}>
                  <td style={index === 4 ? { fontWeight: 600 } : undefined}>{label}</td>
                  <td className="num" style={index === 4 ? { fontWeight: 600 } : undefined}>
                    {value}
                  </td>
                  <td>
                    <span className={`ui-badge ${basis === 'observed' ? '' : 'is-grey'}`}>
                      {u(basis!)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ),
    },
    {
      key: 'undo',
      flip: true,
      right: true,
      ui: (
        <div data-ui style={{ paddingTop: 40 }}>
          <div
            className="ui-toast"
            style={{
              width: 380,
              margin: 0,
              borderRadius: '10px 0 0 10px',
              minHeight: 56,
              fontSize: 15,
            }}
          >
            <span>{u('toast')}</span>
            <span className="ui-ghost" style={{ margin: 0 }}>
              {u('toastUndo')}
            </span>
          </div>
          <div
            className="ui-panel"
            style={{
              width: 380,
              marginTop: 10,
              padding: 14,
              borderRadius: '10px 0 0 10px',
              borderRight: 0,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <strong>{t('demo.customer')}</strong>
              <span className="ui-muted">8 → 7</span>
            </div>
            <div className="ui-track" style={{ marginTop: 8 }}>
              <span style={{ width: '70%' }} />
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'team',
      flip: true,
      ui: (
        <div
          className="ui-panel"
          data-ui
          style={{
            width: 380,
            padding: '14px 0 0',
            marginTop: 40,
            borderRadius: '0 12px 12px 0',
            borderLeft: 0,
            marginLeft: -28,
          }}
        >
          <div style={{ padding: '0 16px 6px 44px', fontWeight: 600 }}>{u('teamHead')}</div>
          <table className="ui-table">
            <tbody>
              {[
                [u('memberA'), u('roleAdmin'), u('accessAll'), true],
                [u('memberB'), u('roleStaff'), u('accessCounter'), false],
                [u('memberC'), u('roleStaff'), u('accessCounter'), false],
              ].map(([name, role, access, admin]) => (
                <tr key={String(name)}>
                  <td style={{ paddingLeft: 44 }}>{name}</td>
                  <td>
                    <span className={`ui-badge ${admin ? '' : 'is-grey'}`}>{role}</span>
                  </td>
                  <td className="ui-muted">{access}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ),
    },
    {
      key: 'locations',
      flip: true,
      ui: (
        <div data-ui style={{ paddingTop: 32 }}>
          <div style={{ fontWeight: 600, marginBottom: 8 }}>{u('locationLabel')}</div>
          <div className="ui-field" style={{ width: 260, justifyContent: 'space-between' }}>
            <span>{u('locationA')}</span>
            <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M6 9l6 6 6-6"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div className="ui-menu" style={{ marginTop: 6 }}>
            <div>
              <span>{u('locationAll')}</span>
              <span className="ui-muted">3</span>
            </div>
            <div className="is-on">
              <span>{u('locationA')}</span>
              <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M5 12.5l4.2 4.2L19 7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <div>
              <span>{u('locationB')}</span>
            </div>
            <div>
              <span>{u('locationC')}</span>
            </div>
          </div>
        </div>
      ),
    },
  ];
  return (
    <section id="funciones" className="l2-section l2-grid">
      <div className="l2-features">
        <h2 className="l2-head" data-in>
          {t('features.title')}
        </h2>
        <div className="l2-cells">
          {cells.map((cell, index) => (
            <article
              key={cell.key}
              className={`l2-cell ${cell.flip ? 'is-flip' : ''}`}
              data-in
              style={delay(index % 3)}
            >
              <div className="l2-cell-text">
                <h3>{t(`features.${cell.key}.title` as Parameters<T>[0])}</h3>
                <p>{t(`features.${cell.key}.body` as Parameters<T>[0])}</p>
              </div>
              <div className={`l2-cell-ui ${cell.right ? 'is-right' : ''}`}>{cell.ui}</div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Faq({ t }: { t: T }) {
  const keys = ['app', 'counter', 'team', 'reward', 'mistake', 'price', 'when'] as const;
  return (
    <section id="preguntas" className="l2-section l2-grid">
      <div className="l2-faq-head">
        <h2 className="l2-head" data-in>
          {t('faq.title')}
        </h2>
      </div>
      <div className="l2-faq-list">
        {keys.map((key, index) => (
          <details key={key} name="l2-faq" open={index === 0} data-in style={delay(index % 4)}>
            <summary>
              {t(`faq.items.${key}.q`)}
              <span className="l2-plus" aria-hidden="true" />
            </summary>
            <p>{t(`faq.items.${key}.a`)}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

function Close({ t }: { t: T }) {
  return (
    <section id="reservar" className="l2-close l2-grid">
      <div className="l2-tile l2-tile-photo l2-drift">
        <img
          src="/assets/l2-scan.webp"
          alt={t('close.scanAlt')}
          width={1600}
          height={2000}
          loading="lazy"
        />
      </div>
      <div className="l2-tile l2-tile-main">
        <h2 className="l2-head" data-in>
          {t('close.title')}
        </h2>
        <p data-in style={delay(1)}>
          {t('close.body')}
        </p>
        <div data-in style={delay(2)}>
          <L2Form />
        </div>
      </div>
      <div className="l2-tile l2-tile-field" aria-hidden="true" />
    </section>
  );
}

function Footer({ t }: { t: T }) {
  return (
    <footer className="l2-footer">
      <span>{t('footer.what')}</span>
      <nav aria-label={t('nav.label')}>
        <a href="#como-funciona" className="l2-link">
          {t('nav.how')}
        </a>
        <a href="#preguntas" className="l2-link">
          {t('nav.faq')}
        </a>
        <a href="/" className="l2-link">
          {t('footer.classic')}
        </a>
      </nav>
      <span>{t('footer.made', { year: new Date().getFullYear() })}</span>
    </footer>
  );
}

/** A QR drawn in code: the three finder squares and a fixed module pattern. Illustrative only. */
function QrDrawing() {
  const size = 25;
  const cells: Array<[number, number]> = [];
  let seed = 7;
  const random = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  const inFinder = (x: number, y: number) =>
    (x < 8 && y < 8) || (x >= size - 8 && y < 8) || (x < 8 && y >= size - 8);
  for (let y = 0; y < size; y += 1)
    for (let x = 0; x < size; x += 1) if (!inFinder(x, y) && random() > 0.52) cells.push([x, y]);
  const finder = (x: number, y: number) => (
    <g key={`${x}-${y}`}>
      <rect x={x} y={y} width={7} height={7} fill="#16211b" />
      <rect x={x + 1} y={y + 1} width={5} height={5} fill="#fff" />
      <rect x={x + 2} y={y + 2} width={3} height={3} fill="#16211b" />
    </g>
  );
  return (
    <svg viewBox={`0 0 ${size} ${size}`} aria-hidden="true" shapeRendering="crispEdges">
      {cells.map(([x, y]) => (
        <rect key={`${x}.${y}`} x={x} y={y} width={1} height={1} fill="#16211b" />
      ))}
      {finder(0, 0)}
      {finder(size - 7, 0)}
      {finder(0, size - 7)}
    </svg>
  );
}
