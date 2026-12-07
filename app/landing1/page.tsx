import type { CSSProperties } from 'react';
import { getTranslations } from 'next-intl/server';
import {
  Engraving,
  FrameCorners,
  Mark,
  Microline,
  Ribbon,
  Rosette,
  Spirograph,
} from '../../components/ornaments';
import { LanguageSwitch } from '../../components/language-switch';
import { Reveal } from '../../components/reveal';
import { StampDemo } from '../../components/stamp-demo';
import { WaitlistForm, WaitlistProvider } from '../../components/waitlist';

// One question: "is this worth reserving a place for my business?" One job: join the waitlist.

export default async function LandingPage() {
  const t = await getTranslations('landing');

  return (
    <WaitlistProvider>
      <div className="security-paper min-h-dvh overflow-x-clip">
        <Header t={t} />
        <main>
          <Note t={t} />
          <How t={t} />
          <Colours t={t} />
          <Clients t={t} />
          <Close t={t} />
        </main>
        <Footer t={t} />
      </div>
    </WaitlistProvider>
  );
}

type T = Awaited<ReturnType<typeof getTranslations<'landing'>>>;

function Header({ t }: { t: T }) {
  const links = [
    ['#como-funciona', t('nav.how')],
    ['#tu-marca', t('nav.colour')],
    ['#tus-clientes', t('nav.clients')],
  ] as const;
  return (
    <header className="mx-auto flex max-w-[1360px] items-center justify-between gap-3 sm:gap-6 px-4 pb-3 pt-4 sm:px-6 lg:px-8">
      <a href="#" className="text-ink">
        <Mark />
      </a>
      <nav
        aria-label={t('nav.label')}
        className="hidden items-center gap-7 text-sm font-medium text-ink-deep lg:flex"
      >
        {links.map(([href, label]) => (
          <a
            key={href}
            href={href}
            className="underline-offset-[6px] decoration-ink/40 hover:underline"
          >
            {label}
          </a>
        ))}
      </nav>
      <div className="flex items-center gap-2 sm:gap-3">
        <LanguageSwitch />
        <a
          href="#reservar"
          className="whitespace-nowrap rounded-[4px] border border-ink px-3 py-2 sm:px-3.5 text-sm font-semibold text-ink transition-colors hover:bg-ink hover:text-paper"
        >
          {t('nav.join')}
        </a>
      </div>
    </header>
  );
}

/** The first viewport: one banknote, which is also a loyalty card, with the signature line as the form. */
function Note({ t }: { t: T }) {
  return (
    <section
      aria-labelledby="note-title"
      className="mx-auto max-w-[1360px] px-3 pb-10 sm:px-6 lg:px-8"
    >
      <div className="relative overflow-hidden rounded-[10px] border border-ink/50 bg-paper-3 p-[7px] shadow-[0_1px_0_rgb(6_42_31/0.08),0_24px_48px_-28px_rgb(6_42_31/0.45)]">
        <div className="relative flex flex-col overflow-hidden rounded-[6px] border-[1.5px] border-ink/70 lg:min-h-[calc(100svh-92px)]">
          <Microline
            text={t('note.microtext')}
            className="border-b border-ink/30 px-2 py-[3px] text-ink/70"
          />
          <Ribbon className="text-ink/45" height={18} />

          <div className="relative grid flex-1 gap-8 px-5 pb-6 pt-6 sm:px-8 lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1.5fr)_minmax(0,0.92fr)] lg:gap-10 lg:px-10 lg:py-6">
            <FrameCorners className="text-ink/60" />

            <div className="order-3 hidden flex-col justify-end lg:order-1 lg:flex">
              <div className="relative">
                <span
                  className="absolute inset-[6%] rounded-[50%] border border-ink/25"
                  aria-hidden="true"
                />
                <span
                  className="absolute inset-[3%] rounded-[50%] border border-ink/15"
                  aria-hidden="true"
                />
                <Engraving
                  plate="/assets/hero-merchant.webp"
                  alt={t('note.portraitAlt')}
                  ratio="1856 / 2304"
                  className="relative text-ink-deep"
                />
              </div>
            </div>

            <div className="order-1 flex flex-col justify-center lg:order-2">
              <h1
                id="note-title"
                className="display text-[length:clamp(2.5rem,4.3vw,4.6rem)] text-ink-deep"
              >
                {t('note.title')}
              </h1>
              <p className="mt-5 max-w-[46ch] text-[17px] leading-relaxed text-ink-deep/85">
                {t('note.lede')}
              </p>
            </div>

            <div className="order-2 flex flex-col gap-5 lg:order-3">
              <p className="flex items-baseline justify-between gap-3 lg:justify-end">
                <span className="text-sm font-medium text-ink-soft">{t('note.series')}</span>
                <span className="serial text-base">{t('note.serial')}</span>
              </p>
              <StampDemo />
            </div>
          </div>

          <div
            id="reservar"
            className="relative scroll-mt-6 border-t border-dashed border-ink/40 bg-paper/70 px-5 py-5 sm:px-8 lg:px-10"
          >
            <WaitlistForm />
          </div>

          <Ribbon className="text-ink/45" height={18} />
          <Microline
            text={t('note.microtext')}
            className="border-t border-ink/30 px-2 py-[3px] text-ink/70"
          />
        </div>
      </div>
    </section>
  );
}

/** The reverse of the note: the counter, engraved, and the three moments of a Stamp. */
function How({ t }: { t: T }) {
  const steps = ['scan', 'stamp', 'reward'] as const;
  return (
    <section
      id="como-funciona"
      aria-labelledby="how-title"
      className="relative bg-ink-deep text-on-deep"
    >
      <Ribbon className="text-on-deep-2/30" height={22} />
      <Reveal className="mx-auto grid max-w-[1360px] gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[1.25fr_1fr] lg:gap-16 lg:px-8 lg:py-28">
        <div className="relative">
          <Spirograph
            size={520}
            className="pointer-events-none absolute -left-24 -top-20 text-on-deep-2 opacity-[0.12]"
          />
          <Engraving
            plate="/assets/counter-scene.webp"
            alt={t('how.sceneAlt')}
            ratio="3 / 2"
            className="relative text-on-deep"
          />
        </div>
        <div className="flex flex-col justify-center">
          <h2 id="how-title" className="display text-[length:clamp(2rem,3.6vw,3.25rem)]">
            {t('how.title')}
          </h2>
          <p className="mt-4 max-w-[44ch] text-lg text-on-deep-2">{t('how.lede')}</p>
          <ol className="mt-10 border-t border-on-deep-2/25">
            {steps.map((step, index) => (
              <li
                key={step}
                className="grid grid-cols-[3.25rem_1fr] gap-4 border-b border-on-deep-2/25 py-6"
              >
                <span className="serial pt-0.5 text-xl text-[#ff8a73]">
                  {`0${index + 1}`.slice(-2)}
                </span>
                <div>
                  <h3 className="text-lg font-semibold text-on-deep">
                    {t(`how.steps.${step}.title`)}
                  </h3>
                  <p className="mt-1 max-w-[52ch] text-on-deep-2">{t(`how.steps.${step}.body`)}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Reveal>
      <Ribbon className="text-on-deep-2/30" height={22} />
    </section>
  );
}

const SERIES = [
  {
    key: 'cafe',
    plate: '/assets/vignette-cafe.webp',
    paper: '#fff4cc',
    ink: '#6b4f00',
    edge: '#d9a400',
    filled: 5,
    required: 8,
    serial: 'C 000014',
    rotate: -4,
  },
  {
    key: 'barber',
    plate: '/assets/vignette-barberia.webp',
    paper: '#e3ebff',
    ink: '#1d3f91',
    edge: '#2457c5',
    filled: 4,
    required: 6,
    serial: 'B 000027',
    rotate: 2,
  },
  {
    key: 'bakery',
    plate: '/assets/vignette-panaderia.webp',
    paper: '#fde6df',
    ink: '#8a2a17',
    edge: '#c2412d',
    filled: 9,
    required: 10,
    serial: 'P 000039',
    rotate: -1.5,
  },
] as const;

/** A series of notes, each comercio its own denomination and colour. */
function Colours({ t }: { t: T }) {
  return (
    <section
      id="tu-marca"
      aria-labelledby="colour-title"
      className="mx-auto max-w-[1360px] px-4 py-20 sm:px-6 lg:px-8 lg:py-28"
    >
      <Reveal>
        <div className="grid gap-6 lg:grid-cols-[1fr_1fr] lg:items-end">
          <h2
            id="colour-title"
            className="display max-w-[16ch] text-[length:clamp(2rem,3.6vw,3.25rem)] text-ink-deep"
          >
            {t('colour.title')}
          </h2>
          <p className="max-w-[48ch] text-lg text-ink-deep/80 lg:justify-self-end">
            {t('colour.lede')}
          </p>
        </div>
        <p className="mt-10 text-sm font-medium text-ink-soft">{t('colour.sample')}</p>
        <ul className="mt-4 grid gap-6 md:grid-cols-3 md:gap-5">
          {SERIES.map((note) => (
            <li
              key={note.key}
              className="rounded-[8px] p-[5px] transition-transform duration-500 ease-[var(--ease-out)] hover:rotate-0 md:[transform:rotate(var(--r))]"
              style={
                {
                  background: note.paper,
                  border: `1px solid ${note.edge}`,
                  '--r': `${note.rotate}deg`,
                } as CSSProperties
              }
            >
              <div
                className="flex h-full flex-col rounded-[5px] p-4"
                style={{ border: `1px solid ${note.edge}`, color: note.ink }}
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="display text-[length:clamp(1.05rem,1.5vw,1.3rem)]">
                    {t(`colour.cards.${note.key}.name`)}
                  </p>
                  <p className="serial shrink-0 pt-1 text-xs">{note.serial}</p>
                </div>
                <Engraving
                  plate={note.plate}
                  alt=""
                  ratio="1 / 1"
                  className="mx-auto my-2 w-[78%]"
                />
                <div
                  className="mt-auto flex items-end justify-between gap-3 border-t pt-3"
                  style={{ borderColor: `${note.edge}66` }}
                >
                  <p className="text-sm font-medium">{t(`colour.cards.${note.key}.reward`)}</p>
                  <p className="display shrink-0 text-2xl tabular-nums">
                    {t('colour.cardProgress', { filled: note.filled, required: note.required })}
                  </p>
                </div>
                <div className="mt-3 flex gap-1.5" aria-hidden="true">
                  {Array.from({ length: note.required }, (_, i) => (
                    <Rosette
                      key={i}
                      size={22}
                      lines={i < note.filled ? 7 : 4}
                      core={i < note.filled}
                      strokeWidth={i < note.filled ? 1.4 : 0.8}
                      className={i < note.filled ? '' : 'opacity-35'}
                    />
                  ))}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}

const ROWS = [
  { key: 'a', initials: 'MF', hue: '#f3dfae', filled: 8, tone: 'near' },
  { key: 'b', initials: 'JP', hue: '#d6e9dc', filled: 4, tone: 'steady' },
  { key: 'c', initials: 'DS', hue: '#f6d9d2', filled: 3, tone: 'lapsed' },
  { key: 'd', initials: 'LD', hue: '#dfe4f6', filled: 9, tone: 'near' },
] as const;

/** The ledger: the Clientes list, printed like a register. */
function Clients({ t }: { t: T }) {
  return (
    <section
      id="tus-clientes"
      aria-labelledby="clients-title"
      className="border-y border-ink/20 bg-paper-3"
    >
      <Reveal className="mx-auto grid max-w-[1360px] gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 lg:px-8 lg:py-28">
        <div>
          <h2
            id="clients-title"
            className="display text-[length:clamp(2rem,3.4vw,3rem)] text-ink-deep"
          >
            {t('clients.title')}
          </h2>
          <p className="mt-4 max-w-[42ch] text-lg text-ink-deep/80">{t('clients.lede')}</p>
        </div>
        <figure className="rounded-[6px] border border-ink/40 bg-paper-3">
          <figcaption className="flex items-center justify-between gap-3 border-b border-ink/40 px-4 py-3 sm:px-5">
            <span className="font-semibold text-ink-deep">{t('clients.caption')}</span>
            <span className="rounded-[3px] border border-ink-line px-1.5 py-px text-xs font-medium text-ink">
              {t('clients.sample')}
            </span>
          </figcaption>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-[15px]">
              <thead>
                <tr className="border-b border-ink/25 text-sm text-ink-soft">
                  <th className="px-4 py-2.5 font-medium sm:px-5">{t('clients.columns.client')}</th>
                  <th className="px-4 py-2.5 font-medium">{t('clients.columns.stamps')}</th>
                  <th className="px-4 py-2.5 font-medium">{t('clients.columns.lastVisit')}</th>
                  <th className="px-4 py-2.5 font-medium sm:pr-5">{t('clients.columns.status')}</th>
                </tr>
              </thead>
              <tbody>
                {ROWS.map((row) => (
                  <tr key={row.key} className="border-b border-ink/15 last:border-0">
                    <td className="px-4 py-3.5 sm:px-5">
                      <span className="flex items-center gap-3">
                        <span
                          className="grid size-8 shrink-0 place-items-center rounded-full text-xs font-semibold text-ink-deep"
                          style={{ background: row.hue }}
                        >
                          {row.initials}
                        </span>
                        <span className="font-medium text-ink-deep">
                          {t(`clients.rows.${row.key}.name`)}
                        </span>
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="flex items-center gap-2">
                        <span className="h-1.5 w-16 overflow-hidden rounded-full bg-ink/12">
                          <span
                            className="block h-full rounded-full bg-ochre"
                            style={{ width: `${row.filled * 10}%` }}
                          />
                        </span>
                        <span className="tabular-nums text-ink-deep">{row.filled}/10</span>
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-ink-soft">
                      {t(`clients.rows.${row.key}.last`)}
                    </td>
                    <td className="px-4 py-3.5 sm:pr-5">
                      <span
                        className={`text-sm font-medium ${row.tone === 'lapsed' ? 'text-vermilion-deep' : row.tone === 'near' ? 'text-[#8a5a00]' : 'text-ink'}`}
                      >
                        {t(`clients.rows.${row.key}.status`)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </figure>
      </Reveal>
    </section>
  );
}

/** The close: the founding series, the hummingbird of the note's reverse, and the form again. */
function Close({ t }: { t: T }) {
  return (
    <section aria-labelledby="close-title" className="bg-ink-deep text-on-deep">
      <Ribbon className="text-on-deep-2/30" height={22} />
      <Reveal className="mx-auto grid max-w-[1360px] items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[1fr_1.1fr] lg:gap-16 lg:px-8 lg:py-28">
        <div className="relative mx-auto w-full max-w-[520px]">
          <Rosette
            size={560}
            lines={14}
            lobes={18}
            strokeWidth={0.25}
            className="pointer-events-none absolute left-1/2 top-1/2 h-auto w-[115%] -translate-x-1/2 -translate-y-1/2 text-on-deep-2/25"
            core={false}
          />
          <Engraving
            plate="/assets/colibri.webp"
            alt={t('close.birdAlt')}
            ratio="1 / 1"
            className="relative text-on-deep"
          />
        </div>
        <div>
          <h2 id="close-title" className="display text-[length:clamp(2.2rem,4vw,3.75rem)]">
            {t('close.title')}
          </h2>
          <p className="mt-5 max-w-[50ch] text-lg text-on-deep-2">{t('close.body')}</p>
          <div className="mt-10 rounded-[6px] border border-on-deep-2/30 p-5 sm:p-6">
            <WaitlistForm tone="deep" layout="stack" />
          </div>
        </div>
      </Reveal>
    </section>
  );
}

function Footer({ t }: { t: T }) {
  return (
    <footer className="bg-ink-deep text-on-deep-2">
      <Microline
        text={t('note.microtext')}
        className="border-y border-on-deep-2/20 px-2 py-[3px] text-on-deep-2/50"
      />
      <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-4 px-4 py-8 text-sm sm:px-6 lg:px-8">
        <span className="text-on-deep">
          <Mark />
        </span>
        <span>{t('footer.made')}</span>
        <span className="tabular-nums">
          {t('footer.rights', { year: new Date().getFullYear() })}
        </span>
      </div>
    </footer>
  );
}
