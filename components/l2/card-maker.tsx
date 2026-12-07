'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { BRAND_COLOURS, CardFace, type BrandColour } from './card-face';
import { useDraft } from './l2-state';

const REWARDS = {
  casado: 10,
  coffee: 8,
  bread: 10,
  cut: 6,
} as const;
type Reward = keyof typeof REWARDS;

const EXAMPLES: Array<{ name: string; colour: BrandColour; reward: Reward }> = [
  { name: 'Café del Parque', colour: 'coffee', reward: 'coffee' },
  { name: 'Panadería La Espiga', colour: 'mustard', reward: 'bread' },
  { name: 'Barbería Don Toño', colour: 'black', reward: 'cut' },
];

/**
 * The section headline is an input: type your business's name and its card appears in your colour.
 * The name follows you to the reservation form at the close.
 */
export function CardMaker() {
  const t = useTranslations('landing2.card');
  const demo = useTranslations('landing2.demo');
  const { name, setName, colour, setColour } = useDraft();
  const [reward, setReward] = useState<Reward>('casado');
  const required = REWARDS[reward];
  const filled = Math.round(required * 0.6);
  const rewardText = t(`rewards.${reward}`);

  return (
    <>
      <label htmlFor="l2-name" className="sr-only">
        {t('inputLabel')}
      </label>
      <input
        id="l2-name"
        className="l2-maker-input"
        value={name}
        onChange={(event) => setName(event.target.value.slice(0, 40))}
        placeholder={t('placeholder')}
        autoComplete="organization"
        spellCheck={false}
      />

      <div className="l2-maker-body">
        <div className="l2-maker-controls">
          <fieldset>
            <legend>{t('colour')}</legend>
            <div className="l2-swatches" role="radiogroup" aria-label={t('colour')}>
              {(Object.keys(BRAND_COLOURS) as BrandColour[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  role="radio"
                  aria-checked={colour === key}
                  aria-label={t(`colours.${key}`)}
                  className="l2-swatch"
                  style={{ background: BRAND_COLOURS[key].fill }}
                  onClick={() => setColour(key)}
                />
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>{t('reward')}</legend>
            <div className="l2-chips" role="radiogroup" aria-label={t('reward')}>
              {(Object.keys(REWARDS) as Reward[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  role="radio"
                  aria-checked={reward === key}
                  className="l2-chip"
                  onClick={() => setReward(key)}
                >
                  {t(`rewards.${key}`)}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>{t('examples')}</legend>
            <div className="l2-chips">
              {EXAMPLES.map((example) => (
                <button
                  key={example.name}
                  type="button"
                  className="l2-chip"
                  aria-pressed={name === example.name}
                  onClick={() => {
                    setName(example.name);
                    setColour(example.colour);
                    setReward(example.reward);
                  }}
                >
                  {example.name}
                </button>
              ))}
            </div>
          </fieldset>
        </div>

        <div className="l2-maker-preview">
          <p className="l2-maker-preview-copy l2-muted">{t('seen')}</p>
          <CardFace
            merchant={name.trim() || t('placeholder')}
            reward={rewardText}
            left={t('left', { count: required - filled })}
            filled={filled}
            required={required}
            colour={colour}
            codeLabel={demo('show')}
          />
        </div>
      </div>
    </>
  );
}
