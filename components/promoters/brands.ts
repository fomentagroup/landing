/** The fictional Merchants of the landing, as decals on a car. */
const ALL = [
  { key: 'cafe', brand: '#5b3a26', ink: '#f6efe6' },
  { key: 'bakery', brand: '#c98f1d', ink: '#1c1406' },
  { key: 'barber', brand: '#171514', ink: '#f3ede2' },
  { key: 'soda', brand: '#5b3a26', ink: '#f6efe6' },
] as const;

export type Brand = (typeof ALL)[number];
export type BrandKey = Brand['key'];

export const brandOf = (key: BrandKey): Brand => ALL.find((b) => b.key === key) ?? ALL[0];

/** The ones the hero offers; the soda only appears in the gallery. */
export const BRANDS = ALL.filter((b) => b.key !== 'soda');
