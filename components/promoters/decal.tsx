'use client';

import { useTranslations } from 'next-intl';
import type { CSSProperties } from 'react';
import { brandOf, type BrandKey } from './brands';
import { QR_PATH, QR_SIZE } from './qr-path';

/** Quiet zone around the code, in modules: scanners need the full 4. */
const QUIET = 4;

/**
 * The printed face of a vehicle decal: the Merchant's colour, mark and name, the real QR and the
 * call to scan. It sizes itself from its container, so it can be placed on any picture.
 */
export function DecalFace({ brand: key }: { brand: BrandKey }) {
  const t = useTranslations('promoters');
  const brand = brandOf(key);
  const side = QR_SIZE + QUIET * 2;
  return (
    <div
      className="pr-face"
      style={{ '--brand': brand.brand, '--brand-ink': brand.ink } as CSSProperties}
    >
      <div className="pr-face-print">
        <span className="pr-face-name">
          <BrandMark brand={key} />
          {t(`brands.${key}`)}
        </span>
        <svg
          className="pr-face-qr"
          viewBox={`${-QUIET} ${-QUIET} ${side} ${side}`}
          shapeRendering="crispEdges"
          aria-hidden="true"
          focusable="false"
        >
          <path d={QR_PATH} />
        </svg>
        <span className="pr-face-call">{t('decal.call')}</span>
      </div>
    </div>
  );
}

function BrandMark({ brand }: { brand: BrandKey }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      {brand === 'cafe' ? (
        <path d="M4 10h19v3h2a5 5 0 0 1 0 11h-3a9 9 0 0 1-7 4h-3a8 8 0 0 1-8-8zm19 6v3a9 9 0 0 1-.3 2H25a2.5 2.5 0 0 0 0-5zM9 2h3v5H9zM15 2h3v5h-3z" />
      ) : brand === 'bakery' ? (
        <path d="M14.5 30V19.5C9 19.5 6 16.5 6 12c4.5 0 7.3 1.8 8.5 5v-3.5C9.8 13 7 10 7 5.5c4 0 6.5 2 7.5 5C14 7 14.5 4 16 1c1.5 3 2 6 1.5 9.5 1-3 3.5-5 7.5-5 0 4.5-2.8 7.5-7.5 8V17c1.2-3.2 4-5 8.5-5 0 4.5-3 7.5-8.5 7.5V30z" />
      ) : brand === 'soda' ? (
        <path d="M3 15h26a13 11 0 0 1-8 10v3H11v-3A13 11 0 0 1 3 15zM10 3h3v8h-3zM16 1h3v10h-3zM22 4h3v7h-3z" />
      ) : (
        <path d="M10 2h12v4H10zM10 26h12v4H10zM11 8h10v3.5L11 18zM21 14.5V20l-9.5 4H11v-3zM21 22.5V24h-3.6z" />
      )}
    </svg>
  );
}
