import { ARTICLES, type Article } from './articles';

/** Short titles for cards and rows. The full title is on the guide itself. */
const SHORT: Record<string, string> = {
  'egg-freezing-true-cost': 'What egg freezing really costs',
  'how-many-eggs': 'How many eggs to freeze',
  'egg-freezing-timeline': 'Your egg freezing timeline',
  'embryo-vs-egg': 'Embryos or eggs?',
  'after-unsuccessful-transfer': 'When a transfer doesn’t work',
  'storage-fees-explained': 'Storage fees explained',
  'reading-success-rates': 'How to read success rates',
  'ivf-cost-breakdown': 'An IVF bill, line by line',
  'ivf-abroad-checklist': 'Checks before IVF abroad',
  'understanding-amh-fsh-afc': 'What your results mean',
  'home-tests-vs-clinic': 'Home test or clinic?',
  'when-to-get-checked': 'When to get checked',
  'lgbtq-family-building': 'Using donor sperm',
  'fertility-medication-costs': 'Why medication costs vary',
  'employer-fertility-benefits': 'Does your employer help?',
};
export { ARTICLES };
export type { Article };
export const shortTitle = (a: Article) => SHORT[a.id] ?? a.title;
export const guide = (id: string) => ARTICLES.find((a) => a.id === id);
export const CATEGORIES = ['All', 'Fertility testing', 'Egg freezing', 'IVF', 'Embryo freezing', 'IUI & donor sperm', 'Costs & planning'] as const;
