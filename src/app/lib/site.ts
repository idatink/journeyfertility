/**
 * Who we are, in one place. Every {{placeholder}} below is shown on the site as written until
 * Ida supplies the real value; never fill one with a guess.
 */
export const SITE = {
  name: 'JourneyFertility',
  url: 'https://journeyfertility.com',
  founder: 'Ida Tinker',
  descriptor: 'non-profit fertility guide and clinic comparison',
  founderReason: '{{one-line reason}}',
  founderBio: '{{bio}}',
  founderLinkedIn: '{{LinkedIn}}',
  nonprofitForm: '{{legal form and number}}',
  nonprofitStatus: '{{status}}',
  legalEntity: '{{legal entity}}',
  companyForm: '{{CIC / charity / other, with number}}',
  registeredAddress: '{{address}}',
  contactEmail: '{{email}}',
  /** Link to the donation page (for example Buy Me a Coffee or Ko-fi) once Ida has set one up. */
  donationUrl: '{{donation link}}',
} as const;

/** True for a value that is still a {{placeholder}}. */
export const isPlaceholder = (value: string) => /\{\{.*\}\}/.test(value);

export interface Faq {
  question: string;
  answer: string;
}

export const FAQS: Faq[] = [
  {
    question: 'How does JourneyFertility work?',
    answer:
      'We break clinic quotes into their real line items (treatment, medication, storage and extras) so you can compare like with like. Search by treatment, location and budget, then see the full cost of each option in one place.',
  },
  {
    question: 'How can I find the most affordable fertility clinic using JourneyFertility?',
    answer:
      'Filter by treatment, region and budget, and compare the full all-in cost of each clinic, including medication, storage and extras, not just the headline fee.',
  },
  {
    question: 'Do I book my treatment directly with JourneyFertility?',
    answer:
      "No. We are a non-profit comparison service, not a clinic. When you're ready, you contact the clinic you've chosen directly to arrange a consultation. The treatment itself is always booked and provided by the clinic.",
  },
  {
    question: 'Can I use NHS funding for fertility treatment?',
    answer:
      'Sometimes. NHS-funded fertility treatment exists but eligibility and how many cycles are covered vary by area. Where a clinic offers an NHS-funded route we flag it with the funding filter, so you can compare that alongside private prices.',
  },
  {
    question: 'What should my fees cover?',
    answer:
      'We show you a complete breakdown of costs including consultation, procedures, medications, storage fees, and any additional services.',
  },
  {
    question: 'What is a success rate?',
    answer:
      'Success rates show the percentage of successful pregnancies or viable embryos from treatments at each clinic. We provide transparent data to help you make informed choices.',
  },
  {
    question: 'Where do the prices and success rates come from?',
    answer:
      "Prices come from each clinic's own published price list where they publish one; clinics that don't publish show 'Price not published' rather than a made-up figure, and medications are always quoted separately. For UK clinics we link to each clinic's verified results on the HFEA register, the UK regulator's own figures. The HFEA only covers the UK: for clinics abroad we show the official national average where one is published, and label any figure from a clinic's own site as clinic-reported.",
  },
  {
    question: 'What should I know about treatment abroad?',
    answer:
      "Fertility treatment is regulated differently in each country, so rules on things like donor anonymity and age limits may not match the UK. Plan for travel and time off, as you may need several trips, and agree with your GP or a UK clinic how follow-up care will work when you get home. If you freeze eggs or embryos abroad, ask what it costs and how long it takes to ship them to a UK clinic later. In Spain, treatment is regulated under Law 14/2006 and egg and sperm donation is anonymous. In Greece, the National Authority of Assisted Reproduction oversees clinics, and since 2022 women can be treated up to age 54 with its permission. In Czechia, every cycle is recorded in a national registry run by ÚZIS, the state health statistics institute, and donation is anonymous.",
  },
];

/**
 * Footer and header links. `live: false` hides a link to a page that does not exist or does not
 * work yet; flip it once the page is real.
 */
export interface NavLink {
  label: string;
  to: string;
  live: boolean;
}

export const FOOTER_NAV: { heading: string; links: NavLink[] }[] = [
  {
    heading: 'Support',
    links: [
      { label: 'FAQs & support', to: '/faqs', live: true },
      { label: 'Contact us', to: '/contact', live: true },
      { label: 'Sign in', to: '/sign-in', live: false },
    ],
  },
  {
    heading: 'Legal',
    links: [
      { label: 'Privacy policy', to: '/privacy', live: true },
      { label: 'Terms of service', to: '/terms', live: true },
      { label: 'Company details', to: '/company', live: true },
    ],
  },
  {
    heading: 'Company',
    links: [
      { label: 'About us', to: '/about', live: true },
      { label: 'Careers', to: '/careers', live: false },
      { label: 'For clinics', to: '/for-clinics', live: true },
    ],
  },
  {
    heading: 'Explore',
    links: [
      { label: 'Learn', to: '/resources', live: true },
      { label: 'Fertility testing', to: '/testing', live: true },
      { label: 'Using the NHS', to: '/nhs', live: true },
      { label: 'Donate', to: '/donate', live: true },
      { label: 'Partnerships', to: '/partnerships', live: false },
    ],
  },
];

/** Desktop nav (design system 0b): Search, Compare, Learn, Sign in. */
export const HEADER_NAV: NavLink[] = [
  { label: 'Search', to: '/search', live: true },
  { label: 'Compare', to: '/#compare', live: true },
  { label: 'Learn', to: '/resources', live: true },
  { label: 'Sign in', to: '/sign-in', live: false },
];

/** The mobile menu adds the pages that only live in the footer on desktop. */
export const MOBILE_MENU_EXTRA: NavLink[] = [
  { label: 'About', to: '/about', live: true },
  { label: 'Using the NHS', to: '/nhs', live: true },
  { label: 'Donate', to: '/donate', live: true },
];

/**
 * Mobile bottom tab bar (design system 0b): Search, Compare, Saved, Learn, You. Saved and You
 * need accounts, which the site does not have yet, so they stay hidden until they are real.
 */
export const TAB_BAR: (NavLink & { icon: 'search' | 'compare' | 'saved' | 'learn' | 'you' })[] = [
  { label: 'Search', to: '/search', live: true, icon: 'search' },
  { label: 'Compare', to: '/#compare', live: true, icon: 'compare' },
  { label: 'Saved', to: '/saved', live: false, icon: 'saved' },
  { label: 'Learn', to: '/resources', live: true, icon: 'learn' },
  { label: 'You', to: '/sign-in', live: false, icon: 'you' },
];
