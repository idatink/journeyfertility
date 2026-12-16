/**
 * Egg freezing, UK against Europe. Indicative ranges, not quotes.
 * UK: from the clinic prices in clinics.ts (cycle £3,195 to £4,745), medication £500 to £2,600
 * and storage £125 to £425 a year. Europe: from the published prices below, at about €1 = £0.86.
 */
type Range = [number, number];
const MODEL: Record<'uk' | 'eu', { cycle: Range; meds: Range; storage: Range; travel: Range }> = {
  uk: { cycle: [3195, 4745], meds: [500, 2600], storage: [125, 425], travel: [0, 0] },
  eu: { cycle: [1700, 2600], meds: [800, 1300], storage: [150, 420], travel: [600, 1500] },
};
export const SHIP_BACK = 3000;

export function estimate(where: 'uk' | 'eu', cycles: number, years: number, ship: boolean): { low: number; high: number } {
  const m = MODEL[where];
  const extra = where === 'eu' && ship ? SHIP_BACK : 0;
  const at = (i: 0 | 1) => cycles * (m.cycle[i] + m.meds[i] + m.travel[i]) + years * m.storage[i] + extra;
  return { low: at(0), high: at(1) };
}

/** Published by each clinic on its own site, in euros. */
export const EU_CLINICS = [
  { name: 'Europe IVF', place: 'Prague', price: '€1,990', note: 'Medication from €600', url: 'https://europeivf.com/en/ivf-cost/' },
  { name: 'Newlife IVF', place: 'Thessaloniki', price: '€2,480', note: 'Includes 1 year of storage', url: 'https://www.newlife-ivf.co.uk/ivf-costs' },
  { name: 'Fertilab', place: 'Barcelona', price: '€2,570', note: 'Includes 3 years of storage', url: 'https://fertilab.com/en/pricing/' },
  { name: 'Institut Marquès', place: 'Barcelona', price: '€2,695', note: 'Includes 2 years of storage', url: 'https://institutomarques.com/en/es/prices-and-financing/treatment-prices/' },
];
