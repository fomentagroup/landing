import type { CSSProperties } from 'react';

/**
 * The customer's card as the consumer app draws it: the Merchant's name on its own colour, the line
 * that says how close the reward is, and the Stamps. Pure, so the hero, the steps and the card maker
 * all render the same card.
 */

export const BRAND_COLOURS = {
  jade: { fill: '#0b6b4f', ink: '#ffffff' },
  coffee: { fill: '#6b3f26', ink: '#ffffff' },
  blue: { fill: '#1f4f8f', ink: '#ffffff' },
  red: { fill: '#b3261e', ink: '#ffffff' },
  mustard: { fill: '#e0a526', ink: '#1b1405' },
  black: { fill: '#1c1f1d', ink: '#ffffff' },
} as const;
export type BrandColour = keyof typeof BRAND_COLOURS;

export function CardFace({
  merchant,
  reward,
  left,
  filled,
  required,
  colour = 'jade',
  code = '4821',
  codeLabel,
  fresh,
  newest,
  className,
}: {
  merchant: string;
  reward: string;
  left: string;
  filled: number;
  required: number;
  colour?: BrandColour;
  code?: string;
  codeLabel: string;
  fresh?: string;
  newest?: number | null;
  className?: string;
}) {
  const brand = BRAND_COLOURS[colour];
  return (
    <div
      data-ui
      className={`ui-card ${className ?? ''}`}
      style={{ '--brand': brand.fill, '--brand-ink': brand.ink } as CSSProperties}
    >
      <div className="ui-card-band">
        <strong>{merchant}</strong>
        <span>{reward}</span>
      </div>
      <div className="ui-card-body">
        <p className="ui-card-left" aria-live="polite">
          {left}
        </p>
        <ol className="ui-stamps" aria-label={`${filled} / ${required}`}>
          {Array.from({ length: required }, (_, index) => {
            const on = index < filled;
            return (
              <li
                key={`${index}-${on && index === newest ? 'new' : 'old'}`}
                className={`ui-stamp ${on ? 'is-on' : ''} ${on && index === newest ? 'is-new' : ''}`}
              >
                {on ? (
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      d="M5 12.5l4.2 4.2L19 7"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                ) : null}
              </li>
            );
          })}
        </ol>
        <div className="ui-card-foot">
          <span>{fresh ?? codeLabel}</span>
          <b>{code}</b>
        </div>
      </div>
    </div>
  );
}
