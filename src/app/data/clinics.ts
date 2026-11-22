// Source of truth for clinic data. Loaded into Netlify Database by db/seed.ts.
import type { AbroadCountry, ClinicCountry } from '../../config/countries';

/**
 * Real, HFEA-licensed UK clinics.
 *
 * Prices are how clinics actually publish them: a single bundled "from" cycle
 * price, with medications quoted separately, and storage where relevant. We do
 * not invent an itemised breakdown a clinic has not published, and we do not
 * invent a price at all — a clinic that does not publish one shows "Request a
 * quote", never a made-up number.
 *
 * Where a figure is shown it comes from the clinic's own published price list
 * on the date noted (`priceCheckedLabel`). Success rates are not republished
 * here: each clinic links to its verified results on the HFEA register, which
 * is the authoritative source.
 */
export interface Clinic {
  id: number;
  slug: string;
  clinicName: string;
  city: string;
  /** the clinic's verified results on the HFEA register */
  hfeaUrl: string;
  fundingRoutes: ('nhs' | 'private')[];
  /** bundled "from" prices per service, in GBP; null = clinic does not publish */
  ivfCycle: number | null;
  eggFreezingCycle: number | null;
  embryoCycle: number | null;
  testingFee: number | null;
  consultation: number | null;
  storagePerYear: number | null;
  /** almost always false — cycle prices exclude drugs */
  medsIncluded: boolean;
  /** where a published price came from, shown against the total */
  priceSourceUrl?: string;
  priceCheckedLabel?: string;

  /* Clinics abroad (Spain, Greece, Czechia). UK clinics leave these out. */

  /** Defaults to 'United Kingdom'. */
  country?: ClinicCountry;
  /**
   * Abroad only: whether the published price already includes travel and accommodation.
   * Every non-UK card shows "Travel included" or "Travel not included".
   */
  travelIncluded?: boolean;
  /** Abroad only: a published travel and accommodation figure in GBP, where there is one. */
  travelEstimateGbp?: number | null;
  /** Abroad, egg freezing only: the published cost of shipping eggs home, in GBP. */
  eggShippingGbp?: number | null;
  /** When prices were converted to GBP: the original currency, amount and date. */
  convertedFrom?: { currency: 'EUR' | 'CZK'; amount: number; on: string };
  /**
   * Abroad only: a success figure from the clinic's own site. Shown under the national average,
   * labelled "Clinic-reported, not independently verified", and never used to rank or sort.
   */
  clinicReportedSuccess?: { ratePercent: number; ageBand: string; year: number; url: string };
}

// The HFEA "Choose a Fertility Clinic" tool, where each clinic's regulated
// success rates can be checked at source.
export const HFEA = 'https://www.hfea.gov.uk/choose-a-clinic/clinic-search/';

export const REAL_CLINICS: Clinic[] = [
  {
    id: 1,
    slug: 'crgh',
    clinicName: 'CRGH (Centre for Reproductive & Genetic Health)',
    city: 'London',
    hfeaUrl: HFEA,
    fundingRoutes: ['private'],
    ivfCycle: 5790,
    eggFreezingCycle: 3350,
    embryoCycle: null,
    testingFee: 250,
    consultation: 250,
    storagePerYear: 425,
    medsIncluded: false,
    priceSourceUrl: 'https://crgh.co.uk/pricelist/',
    priceCheckedLabel: 'Jul 2026',
  },
  {
    id: 2,
    slug: 'create-fertility',
    clinicName: 'CREATE Fertility',
    city: 'London & nationwide',
    hfeaUrl: HFEA,
    fundingRoutes: ['private'],
    ivfCycle: 3795,
    eggFreezingCycle: 3195,
    embryoCycle: null,
    testingFee: 175,
    consultation: 175,
    storagePerYear: null,
    medsIncluded: false,
    priceSourceUrl: 'https://www.createfertility.co.uk/costs',
    priceCheckedLabel: 'Jul 2026',
  },
  {
    id: 3,
    slug: 'manchester-fertility',
    clinicName: 'Manchester Fertility',
    city: 'Manchester',
    hfeaUrl: HFEA,
    fundingRoutes: ['private'],
    // All from Manchester Fertility's own patient price list PDF. Its egg
    // freezing figure (£4,200) is lower than the £4,995 we had from a later web
    // read, i.e. prices have since risen — so the whole entry is dated to the
    // PDF rather than mixing vintages under a single "checked" label.
    ivfCycle: 4150,
    eggFreezingCycle: 4200,
    // "Elective Embryo Freezing" — includes freezing + first year storage and a
    // first frozen transfer; medications (£985–£2,600) quoted separately.
    embryoCycle: 4675,
    testingFee: null,
    consultation: null,
    storagePerYear: 365,
    medsIncluded: false,
    priceSourceUrl:
      'https://www.manchesterfertility.com/media/filer_public/d3/fb/d3fbf6e4-da3f-48e9-a224-42cf886d0e0b/manchester_fertility_price_list_jan_2024.pdf',
    priceCheckedLabel: 'Jan 2024 list',
  },
  {
    id: 4,
    slug: 'care-fertility',
    clinicName: 'Care Fertility',
    city: 'Nottingham & nationwide',
    hfeaUrl: HFEA,
    fundingRoutes: ['nhs', 'private'],
    ivfCycle: null,
    eggFreezingCycle: null,
    embryoCycle: null,
    testingFee: null,
    consultation: null,
    storagePerYear: null,
    medsIncluded: false,
  },
  {
    id: 5,
    slug: 'lister-fertility',
    clinicName: 'The Lister Fertility Clinic',
    city: 'London',
    hfeaUrl: HFEA,
    fundingRoutes: ['private'],
    ivfCycle: null,
    eggFreezingCycle: null,
    embryoCycle: null,
    testingFee: null,
    consultation: null,
    storagePerYear: null,
    medsIncluded: false,
  },
  {
    id: 6,
    slug: 'argc',
    clinicName: 'ARGC (Assisted Reproduction & Gynaecology Centre)',
    city: 'London',
    hfeaUrl: HFEA,
    fundingRoutes: ['private'],
    ivfCycle: null,
    eggFreezingCycle: null,
    embryoCycle: null,
    testingFee: null,
    consultation: null,
    storagePerYear: null,
    medsIncluded: false,
  },
  {
    id: 7,
    slug: 'bourn-hall',
    clinicName: 'Bourn Hall Clinic',
    city: 'Cambridge',
    hfeaUrl: HFEA,
    fundingRoutes: ['nhs', 'private'],
    // Bourn Hall does not sell a standalone "elective embryo freezing" product.
    // The cost to create and freeze embryos is the IVF package (£4,495), which
    // includes the freeze fee, first year of storage and a transfer; medication
    // is separate, and storage after year one is £420/yr. From their patient
    // price list.
    ivfCycle: 4495,
    eggFreezingCycle: null,
    embryoCycle: 4495,
    testingFee: null,
    consultation: 275,
    storagePerYear: 420,
    medsIncluded: false,
    priceSourceUrl: 'https://www.bournhall.co.uk/fees-funding/our-prices/',
    priceCheckedLabel: '2024 list',
  },
  {
    id: 8,
    slug: 'tfp-oxford',
    clinicName: 'TFP Oxford Fertility',
    city: 'Oxford',
    hfeaUrl: HFEA,
    fundingRoutes: ['private'],
    ivfCycle: null,
    eggFreezingCycle: null,
    embryoCycle: null,
    testingFee: null,
    consultation: null,
    storagePerYear: null,
    medsIncluded: false,
  },
  {
    id: 9,
    slug: 'guys-st-thomas',
    clinicName: "Guy's & St Thomas' Assisted Conception Unit",
    city: 'London',
    hfeaUrl: HFEA,
    fundingRoutes: ['nhs', 'private'],
    ivfCycle: null,
    eggFreezingCycle: null,
    embryoCycle: null,
    testingFee: null,
    consultation: null,
    storagePerYear: null,
    medsIncluded: false,
  },
  {
    id: 10,
    slug: 'newlife-fertility',
    clinicName: 'NewLife Fertility',
    city: 'Kent',
    hfeaUrl: HFEA,
    fundingRoutes: ['private'],
    ivfCycle: null,
    eggFreezingCycle: null,
    embryoCycle: null,
    testingFee: null,
    consultation: null,
    storagePerYear: null,
    medsIncluded: false,
  },
  {
    id: 11,
    slug: 'the-evewell',
    clinicName: "The Evewell",
    city: 'London',
    hfeaUrl: HFEA,
    fundingRoutes: ['private'],
    ivfCycle: 4095,
    eggFreezingCycle: 4050,
    embryoCycle: null,
    testingFee: 250,
    consultation: 250,
    storagePerYear: 380,
    medsIncluded: false,
    priceSourceUrl: 'https://www.evewell.com/pricing/',
    priceCheckedLabel: 'Jul 2026',
  },
  {
    id: 12,
    slug: 'london-womens-clinic',
    clinicName: "London Women's Clinic",
    city: 'London & nationwide',
    hfeaUrl: HFEA,
    fundingRoutes: ['private'],
    ivfCycle: null,
    eggFreezingCycle: 6100,
    // Published embryo-freezing cycle "from" price (first cycle; £3,650 second,
    // £3,450 third). Medications separate, as with every cycle price here.
    embryoCycle: 3950,
    testingFee: null,
    consultation: null,
    storagePerYear: null,
    medsIncluded: false,
    priceSourceUrl: 'https://www.londonwomensclinic.com/about/prices/',
    priceCheckedLabel: 'Jul 2026',
  },
  {
    id: 13,
    slug: 'herts-essex-fertility',
    clinicName: "Herts & Essex Fertility Centre",
    city: 'Cheshunt',
    hfeaUrl: HFEA,
    fundingRoutes: ['private'],
    ivfCycle: null,
    eggFreezingCycle: null,
    embryoCycle: null,
    testingFee: null,
    consultation: null,
    storagePerYear: null,
    medsIncluded: false,
  },
  {
    id: 14,
    slug: 'gcrm-glasgow',
    clinicName: "Glasgow Centre for Reproductive Medicine (GCRM)",
    city: 'Glasgow',
    hfeaUrl: HFEA,
    fundingRoutes: ['private'],
    ivfCycle: null,
    eggFreezingCycle: null,
    embryoCycle: null,
    testingFee: null,
    consultation: null,
    storagePerYear: null,
    medsIncluded: false,
  },
  {
    id: 15,
    slug: 'nurture-fertility',
    clinicName: "Nurture Fertility (TFP)",
    city: 'Nottingham',
    hfeaUrl: HFEA,
    fundingRoutes: ['private'],
    ivfCycle: null,
    eggFreezingCycle: null,
    embryoCycle: null,
    testingFee: null,
    consultation: null,
    storagePerYear: null,
    medsIncluded: false,
  },
  {
    id: 16,
    slug: 'thames-valley-fertility',
    clinicName: "Thames Valley Fertility (TFP)",
    city: 'Maidenhead',
    hfeaUrl: HFEA,
    fundingRoutes: ['private'],
    ivfCycle: null,
    eggFreezingCycle: null,
    embryoCycle: null,
    testingFee: null,
    consultation: null,
    storagePerYear: null,
    medsIncluded: false,
  },
  {
    id: 17,
    slug: 'hewitt-fertility',
    clinicName: "Hewitt Fertility Centre",
    city: 'Liverpool',
    hfeaUrl: HFEA,
    fundingRoutes: ['nhs', 'private'],
    ivfCycle: null,
    eggFreezingCycle: null,
    embryoCycle: null,
    testingFee: null,
    consultation: null,
    storagePerYear: null,
    medsIncluded: false,
  },
  {
    id: 18,
    slug: 'leeds-fertility',
    clinicName: "Leeds Fertility",
    city: 'Leeds',
    hfeaUrl: HFEA,
    fundingRoutes: ['nhs', 'private'],
    ivfCycle: null,
    eggFreezingCycle: null,
    embryoCycle: null,
    testingFee: null,
    consultation: null,
    storagePerYear: null,
    medsIncluded: false,
  },
  {
    id: 19,
    slug: 'newcastle-fertility',
    clinicName: "Newcastle Fertility Centre",
    city: 'Newcastle',
    hfeaUrl: HFEA,
    fundingRoutes: ['nhs', 'private'],
    ivfCycle: null,
    eggFreezingCycle: null,
    embryoCycle: null,
    testingFee: null,
    consultation: null,
    storagePerYear: null,
    medsIncluded: false,
  },
  {
    id: 20,
    slug: 'wales-fertility-institute',
    clinicName: "Wales Fertility Institute",
    city: 'Cardiff',
    hfeaUrl: HFEA,
    fundingRoutes: ['nhs', 'private'],
    ivfCycle: null,
    eggFreezingCycle: null,
    embryoCycle: null,
    testingFee: null,
    consultation: null,
    storagePerYear: null,
    medsIncluded: false,
  },
  {
    id: 21,
    slug: 'wessex-fertility',
    clinicName: "Wessex Fertility",
    city: 'Southampton',
    hfeaUrl: HFEA,
    fundingRoutes: ['private'],
    ivfCycle: null,
    eggFreezingCycle: null,
    embryoCycle: null,
    testingFee: null,
    consultation: null,
    storagePerYear: null,
    medsIncluded: false,
  },
  {
    id: 22,
    slug: 'complete-fertility',
    clinicName: "Complete Fertility Centre",
    city: 'Southampton',
    hfeaUrl: HFEA,
    fundingRoutes: ['nhs', 'private'],
    ivfCycle: null,
    eggFreezingCycle: null,
    embryoCycle: null,
    testingFee: null,
    consultation: null,
    storagePerYear: null,
    medsIncluded: false,
  },
  {
    id: 23,
    slug: 'kings-fertility',
    clinicName: "Kings Fertility",
    city: 'London',
    hfeaUrl: HFEA,
    fundingRoutes: ['nhs', 'private'],
    ivfCycle: null,
    eggFreezingCycle: null,
    embryoCycle: null,
    testingFee: null,
    consultation: null,
    storagePerYear: null,
    medsIncluded: false,
  },
  {
    id: 24,
    slug: 'agora-clinic',
    clinicName: "The Agora Clinic",
    city: 'Brighton',
    hfeaUrl: HFEA,
    fundingRoutes: ['private'],
    ivfCycle: null,
    eggFreezingCycle: null,
    embryoCycle: null,
    testingFee: null,
    consultation: null,
    storagePerYear: null,
    medsIncluded: false,
  },
  {
    id: 25,
    slug: 'cambridge-ivf',
    clinicName: "Cambridge IVF (Addenbrooke’s)",
    city: 'Cambridge',
    hfeaUrl: HFEA,
    fundingRoutes: ['nhs', 'private'],
    ivfCycle: null,
    eggFreezingCycle: null,
    embryoCycle: null,
    testingFee: null,
    consultation: null,
    storagePerYear: null,
    medsIncluded: false,
  },
];

export const countryOf = (c: Pick<Clinic, 'country'>): ClinicCountry => c.country ?? 'United Kingdom';
export const isAbroad = (c: Pick<Clinic, 'country'>) => countryOf(c) !== 'United Kingdom';

export const UK_CLINIC_COUNT = REAL_CLINICS.filter((c) => !isAbroad(c)).length;
export const ABROAD_CLINIC_COUNT = REAL_CLINICS.filter(isAbroad).length;
export const ABROAD_COUNTRIES_LISTED = [
  ...new Set(REAL_CLINICS.filter(isAbroad).map((c) => countryOf(c) as AbroadCountry)),
];

/**
 * Coverage wording, driven by the data so the site never claims more than it lists. The
 * decision (Nov 2026) is to cover the UK and abroad; until a clinic abroad is in REAL_CLINICS
 * this reads "in the UK", and it switches to "in the UK and abroad" with the first one.
 */
export const COVERAGE = ABROAD_CLINIC_COUNT > 0 ? 'in the UK and abroad' : 'in the UK';
