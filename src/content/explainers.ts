/**
 * "In plain words" explainer cards for /search. Two sentences at most, then three next steps.
 * Every price in a step is the lowest real published figure in the site's data, worked out
 * here, never typed in. If there is no figure the step is written without one.
 */
import { REAL_CLINICS, type Clinic } from '../app/data/clinics';
import { FERTILITY_TESTS } from '../app/lib/tests';
import type { ServiceKey } from './services';

const gbp = (n: number) => `£${n.toLocaleString('en-GB')}`;

const lowest = (field: keyof Clinic): number | null => {
  const values = REAL_CLINICS.map((c) => c[field]).filter((v): v is number => typeof v === 'number' && v > 0);
  return values.length ? Math.min(...values) : null;
};

const lowestKit = (() => {
  const values = FERTILITY_TESTS.filter((t) => t.market === 'UK' && t.currency === 'GBP' && t.price !== null).map(
    (t) => t.price as number,
  );
  return values.length ? Math.min(...values) : null;
})();

const from = (label: string, n: number | null, suffix = '') => (n === null ? label : `${label}, from ${gbp(n)}${suffix}`);

export interface Explainer {
  title: string;
  body: string;
  steps: { text: string; href?: string }[];
}

export const EXPLAINERS: Record<ServiceKey, Explainer> = {
  fertility_testing: {
    title: 'Fertility testing, in plain words',
    body: "A blood test can measure hormones such as AMH, which gives a sense of how many eggs you have left. It can't tell you whether you will get pregnant, but it helps you plan.",
    steps: [
      { text: from('At-home finger-prick kits', lowestKit), href: '/testing' },
      { text: from('Clinic checks with a scan', lowest('testingFee')) },
      { text: 'Talk your results through with a clinician' },
    ],
  },
  egg_freezing: {
    title: 'Egg freezing, in plain words',
    body: 'After about two weeks of hormone injections, your eggs are collected and frozen to use later. The younger you are when you freeze them, the better the chance each egg leads to a baby.',
    steps: [
      { text: from('Check your hormone levels first', lowestKit), href: '/testing' },
      { text: from('Compare one cycle', lowest('eggFreezingCycle')) },
      { text: from('Ask about storage', lowest('storagePerYear'), ' a year') },
    ],
  },
  embryo_freezing: {
    title: 'Embryo freezing, in plain words',
    body: 'Your eggs are collected and fertilised with sperm, and the embryos that develop are frozen for later. You need sperm from a partner or a donor at the time of freezing.',
    steps: [
      { text: from('Check your hormone levels first', lowestKit), href: '/testing' },
      { text: from('Compare one cycle', lowest('embryoCycle')) },
      { text: from('Ask about storage', lowest('storagePerYear'), ' a year') },
    ],
  },
  ivf: {
    title: 'IVF, in plain words',
    body: 'Your eggs are collected, fertilised in a lab, and an embryo is placed in your womb. The NHS may fund some cycles where you live, so check that first.',
    steps: [
      { text: 'See whether the NHS can fund your treatment', href: '/nhs' },
      { text: from('Compare one cycle', lowest('ivfCycle')) },
      { text: 'Ask each clinic what medication costs, as most quote it separately' },
    ],
  },
};
