import type { ArtName } from './ui';
import type { ServiceType } from './data/clinics';
import { PHOTO } from './photos';

export const SERVICES: Record<ServiceType, { name: string; path: string; bestIf: string }> = {
  fertility: { name: 'Fertility testing', path: '/fertility-testing', bestIf: 'Best if you want a baseline first.' },
  'egg-freezing': { name: 'Egg freezing', path: '/egg-freezing', bestIf: 'Best if you might want a baby later.' },
  ivf: { name: 'IVF', path: '/ivf', bestIf: 'Best if you’ve been told IVF could help.' },
  embryo: { name: 'Embryo freezing', path: '/embryo-freezing', bestIf: 'Best if you have a partner or donor sperm.' },
};
export const SERVICE_ORDER: ServiceType[] = ['fertility', 'egg-freezing', 'ivf', 'embryo'];

type Step = { title: string; body: string; art: ArtName };
export interface Treatment {
  title: string;
  lead: string;
  photo: (typeof PHOTO)[keyof typeof PHOTO];
  how: { title: string; lead: string; steps: [Step, Step, Step] };
  guides: string[];
}

export const TREATMENTS: Record<Exclude<ServiceType, 'fertility'>, Treatment> = {
  'egg-freezing': {
    title: 'Egg freezing, with the full cost.',
    lead: 'Compare what UK clinics publish, side by side.',
    photo: PHOTO.sky,
    how: {
      title: 'How egg freezing works',
      lead: 'It keeps options open. It is not a guarantee.',
      steps: [
        { title: 'Stimulation', art: 'grow', body: 'About 2 weeks of daily hormone injections, with a few short scans.' },
        { title: 'Egg collection', art: 'many', body: 'A 15 to 20 minute procedure, under sedation.' },
        { title: 'Freezing and storage', art: 'hold', body: 'Your eggs are frozen. You pay a storage fee each year.' },
      ],
    },
    guides: ['egg-freezing-true-cost', 'how-many-eggs', 'egg-freezing-timeline'],
  },
  ivf: {
    title: 'IVF costs, side by side.',
    lead: 'Compare what UK clinics publish, and check the NHS first.',
    photo: PHOTO.flower,
    how: {
      title: 'How IVF works',
      lead: 'Success varies sharply with age. It is never guaranteed.',
      steps: [
        { title: 'Egg collection', art: 'many', body: 'About 2 weeks of hormones, then a short procedure to collect your eggs.' },
        { title: 'Fertilisation', art: 'meet', body: 'Eggs meet sperm in the lab. Embryos grow for a few days.' },
        { title: 'Embryo transfer', art: 'hold', body: 'One embryo goes into your womb. Others can be frozen for later.' },
      ],
    },
    guides: ['ivf-cost-breakdown', 'reading-success-rates', 'ivf-abroad-checklist'],
  },
  embryo: {
    title: 'Embryo freezing costs, side by side.',
    lead: 'Compare what UK clinics publish, and what each price leaves out.',
    photo: PHOTO.resting,
    how: {
      title: 'How embryo freezing works',
      lead: 'The same path as IVF, paused. It is not a guarantee.',
      steps: [
        { title: 'Egg collection', art: 'many', body: 'Hormones mature your eggs. A short procedure collects them.' },
        { title: 'Fertilisation', art: 'meet', body: 'Sperm from a partner or donor fertilises the eggs in the lab.' },
        { title: 'Freezing and storage', art: 'hold', body: 'Embryos are frozen. You pay a storage fee each year.' },
      ],
    },
    guides: ['embryo-vs-egg', 'storage-fees-explained', 'after-unsuccessful-transfer'],
  },
};

export const FAQS: { q: string; a: string }[] = [
  { q: 'Where do the prices come from?', a: 'From each clinic’s own published price list, with the date we checked it. If a clinic doesn’t publish a price, we say so.' },
  { q: 'Do I book through you?', a: 'No. We compare, the clinic treats. When you’re ready, you contact the clinic directly.' },
  { q: 'Can I use the NHS?', a: 'Sometimes. What’s funded depends on where you live, so check with your GP before you pay for anything.' },
  { q: 'What does a price leave out?', a: 'Nearly always medication, which clinics quote separately. Ask about scans, freezing, storage and cancelled cycles too.' },
  { q: 'What is a success rate?', a: 'It can be counted per cycle, per egg collection or per embryo transfer, so always check which. For UK clinics we link to the regulator, the HFEA.' },
  { q: 'Who pays for JourneyFertility?', a: 'We’re non-profit. We take no fees from clinics, and no clinic can pay to be listed or ranked higher.' },
  { q: 'What about treatment abroad?', a: 'Rules on donor anonymity and age limits differ by country. Plan for several trips, follow-up care at home, and the cost of shipping eggs or embryos.' },
  { q: 'Is this medical advice?', a: 'No. It’s general information to help you ask better questions. Talk decisions through with your GP or a fertility specialist.' },
];
