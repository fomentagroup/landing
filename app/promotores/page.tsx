import type { Metadata, Viewport } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import { Bricolage_Grotesque, IBM_Plex_Mono } from 'next/font/google';
import { Mark } from '../../components/ornaments';
import { L3Lang } from '../../components/l3/l3-lang';
import { L3Motion } from '../../components/l3/l3-motion';
import { CarHero } from '../../components/promoters/car-hero';
import { PromoterForm } from '../../components/promoters/promoter-form';
import {
  Earn,
  Fair,
  Gallery,
  How,
  Merchants,
  Panel,
  Questions,
} from '../../components/promoters/sections';
import '../landing3.css';
import './promotores.css';

// "Bajando a la calle": the official landing walks out of the café and onto a driver's car. Still
// to come: the scrubbed desktop hero and step two of the form. Design: PROMOTORES.md.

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
  const t = await getTranslations('promoters.meta');
  const locale = await getLocale();
  return {
    metadataBase: new URL('https://fomentadigital.com'),
    title: t('title'),
    description: t('description'),
    openGraph: {
      title: t('title'),
      description: t('description'),
      url: '/promotores',
      siteName: 'Fomenta',
      type: 'website',
      locale: locale.replace('-', '_'),
      images: [{ url: '/promotores/share.jpg', width: 1200, height: 630 }],
    },
    twitter: { card: 'summary_large_image' },
    icons: { icon: '/landing3/icon.svg' },
    // A draft until its copy is approved (FOM-209). Remove this line at launch.
    robots: { index: false, follow: false },
  };
}

export const viewport: Viewport = { themeColor: '#1f2426' };

export default async function Promoters() {
  const t = await getTranslations('promoters');
  const links = [
    ['#como-funciona', t('nav.how')],
    ['#como-ganas', t('nav.earn')],
    ['#tu-panel', t('nav.panel')],
    ['#preguntas', t('nav.faq')],
  ] as const;
  return (
    <div className={`l3 pr ${display.variable} ${mono.variable}`}>
      <L3Motion />
      <a href="#main" className="l3-skip">
        {t('nav.skip')}
      </a>
      <header className="l3-nav">
        <a href="/" className="l3-nav-mark" aria-label="Fomenta">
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
      <main id="main" tabIndex={-1}>
        <CarHero />
        <How t={t} />
        <Earn t={t} />
        <Gallery t={t} />
        <Panel t={t} />
        <Fair t={t} />
        <Questions t={t} />
        <section id="reservar" className="pr-close" aria-labelledby="pr-close-title">
          <div className="l3-wrap pr-close-grid">
            <div>
              <h2 id="pr-close-title" className="l3-title">
                {t('close.title')}
              </h2>
              <p className="l3-lede">{t('close.body')}</p>
            </div>
            <PromoterForm />
          </div>
        </section>
        <Merchants t={t} />
      </main>
      <footer className="l3-footer">
        <div className="l3-wrap l3-footer-grid">
          <div className="l3-footer-brand">
            <Mark />
            <span>{t('footer.what')}</span>
          </div>
          <nav className="l3-footer-links" aria-label="Fomenta">
            <a href="/">{t('footer.merchants')}</a>
          </nav>
          <div className="l3-footer-end">
            <L3Lang />
            <span>{t('footer.made', { year: new Date().getFullYear() })}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
