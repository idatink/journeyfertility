export type ServiceType = 'egg-freezing' | 'embryo' | 'ivf' | 'fertility';

/**
 * Real, HFEA-licensed UK clinics.
 *
 * Prices are how clinics actually publish them: a single bundled "from" cycle
 * price, with medications quoted separately, and storage where relevant. We do
 * not invent an itemised breakdown a clinic has not published, and we do not
 * invent a price at all — a clinic that does not publish one shows "Price not
 * published", never a made-up number.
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
  /** other towns the group treats or tests in, from its own site or the HFEA search */
  branches?: string[];
  /** this clinic's own published range for stimulation medication */
  meds?: [number, number];
  /** the clinic's own published average total, where it prints one */
  ownTotal?: Partial<Record<ServiceType, [number, number]>>;
  /** services whose cycle price already includes the first year of storage */
  firstYearStorage?: ServiceType[];
  /** other charges the clinic lists as needed on top, per service */
  alsoAdd?: Partial<Record<ServiceType, { label: string; amount: number }>>;
  /** where a published price came from, shown against the total */
  priceSourceUrl?: string;
  priceCheckedLabel?: string;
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
    alsoAdd: { 'egg-freezing': { label: 'Monitoring blood tests', amount: 620 } },
    priceSourceUrl: 'https://crgh.co.uk/pricelist/',
    priceCheckedLabel: 'Dec 2026',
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
    branches: ['Birmingham', 'Bristol', 'Bury', 'Cardiff', 'Hertfordshire', 'Leeds', 'Liverpool', 'Loughton', 'Manchester', 'Nottingham', 'Oxford', 'Sheffield', 'Southampton', 'Wimbledon', 'Wolverhampton'],
    priceSourceUrl: 'https://www.createfertility.co.uk/costs',
    priceCheckedLabel: 'Dec 2026',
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
    meds: [985, 2600],
    firstYearStorage: ['embryo'],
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
    branches: ['Bath', 'Birmingham', 'Bristol', 'Cardiff', 'London', 'Manchester', 'Plymouth', 'Sheffield'],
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
    // From Bourn Hall's "Financial Information" PDF dated 2 Jul 2026.
    // No standalone "elective embryo freezing" product: the cost to create and
    // freeze embryos is the IVF package (£4,495, unchanged from the 2024 list),
    // medication separate. Egg freezing package £4,745 includes the first 12
    // months of storage. The 2026 list doesn't state the yearly storage fee
    // clearly, so storage is left blank rather than mixing in the 2024 £420.
    ivfCycle: 4495,
    eggFreezingCycle: 4745,
    embryoCycle: 4495,
    testingFee: null,
    consultation: 275,
    storagePerYear: null,
    medsIncluded: false,
    branches: ['Norwich'],
    meds: [1800, 3000],
    firstYearStorage: ['egg-freezing'],
    priceSourceUrl:
      'https://www.bournhall.co.uk/wp-content/uploads/Financial-Information-Bourn-Hall-Fertility-Clinic-02.7.2026.pdf',
    priceCheckedLabel: 'Jul 2026 list',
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
    // Self-funded pathway price list. Medication is not included. The page
    // carries no "valid from" date, so it is dated to when it was read.
    ivfCycle: 3675,
    eggFreezingCycle: 3300,
    embryoCycle: 3990,
    testingFee: null,
    consultation: 300,
    storagePerYear: 350,
    medsIncluded: false,
    meds: [700, 1200],
    priceSourceUrl: 'https://guysandstthomasspecialistcare.co.uk/services/self-funded-fertility-pathway/',
    priceCheckedLabel: 'Dec 2026',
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
    firstYearStorage: ['egg-freezing'],
    priceSourceUrl: 'https://www.evewell.com/pricing/',
    priceCheckedLabel: 'Dec 2026',
  },
  {
    id: 12,
    slug: 'london-womens-clinic',
    clinicName: "London Women's Clinic",
    city: 'London & nationwide',
    hfeaUrl: HFEA,
    fundingRoutes: ['private'],
    ivfCycle: 3995,
    // £3,450 is the price. £6,100 to £7,300 is the clinic's own average total.
    eggFreezingCycle: 3450,
    // Published embryo-freezing cycle "from" price (first cycle; £3,650 second,
    // £3,450 third). Medications separate, as with every cycle price here.
    embryoCycle: 3950,
    testingFee: null,
    consultation: null,
    storagePerYear: null,
    medsIncluded: false,
    branches: ['Brentwood', 'Brighton', 'Bristol', 'Bromley', 'Cambridge', 'Canterbury', 'Cardiff', 'Colchester', 'Darlington', 'Guildford', 'Harrow', 'Oxford', 'Reading', 'Swansea', 'Tunbridge Wells', 'York'],
    ownTotal: { 'egg-freezing': [6100, 7300], ivf: [9140, 10640], embryo: [7880, 8880] },
    priceSourceUrl: 'https://www.londonwomensclinic.com/about/prices/',
    priceCheckedLabel: 'Dec 2026',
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
    // TFP GCRM fertility preservation page: egg freezing includes retrieval and
    // freezing; embryo freezing includes retrieval, fertilisation and freezing.
    // Medication separate. No date on the page, so dated to when it was read.
    ivfCycle: 5830,
    eggFreezingCycle: 3845,
    embryoCycle: 5405,
    testingFee: null,
    consultation: null,
    storagePerYear: 389,
    medsIncluded: false,
    meds: [900, 3250],
    firstYearStorage: ['egg-freezing', 'embryo'],
    priceSourceUrl: 'https://tfp-fertility.com/en-gb/tfp-gcrm-fertility/fertility-preservation',
    priceCheckedLabel: 'Nov 2026',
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

const COMPONENT_LABELS: Record<string, string> = {
  consultation: 'Consultation',
  storagePerYear: 'First year of storage',
};

/**
 * Each service has one bundled "headline" price plus the extra published items
 * shown alongside it. The columns rendered are exactly these, so the figures on
 * screen are the ones summed into the "from" total.
 */
const SERVICE_CONFIG: Record<
  ServiceType,
  { cycleKey: keyof Clinic; cycleLabel: string; extras: (keyof Clinic)[] }
> = {
  'egg-freezing': {
    cycleKey: 'eggFreezingCycle',
    cycleLabel: 'Egg freezing cycle',
    extras: ['consultation', 'storagePerYear'],
  },
  embryo: {
    cycleKey: 'embryoCycle',
    cycleLabel: 'Embryo freeze & store',
    extras: ['consultation', 'storagePerYear'],
  },
  ivf: {
    cycleKey: 'ivfCycle',
    cycleLabel: 'IVF cycle',
    extras: ['consultation'],
  },
  fertility: {
    cycleKey: 'testingFee',
    cycleLabel: 'Assessment & consultation',
    extras: [],
  },
};

export interface PricedClinic extends Clinic {
  /** columns for this service: the cycle price and any published extras */
  components: { key: string; label: string; amount: number | null; included?: boolean }[];
  /** true when the clinic does not publish a cycle price for this service */
  priceOnRequest: boolean;
  /** sum of the published components, or null when the cycle price is not published */
  fromTotal: number | null;
}

export function getServiceData(serviceType: ServiceType): PricedClinic[] {
  const cfg = SERVICE_CONFIG[serviceType];
  const columns: (keyof Clinic)[] = [cfg.cycleKey, ...cfg.extras];

  return REAL_CLINICS.map((clinic) => {
    const components: PricedClinic['components'] = columns.map((key) =>
      key === 'storagePerYear' && clinic.firstYearStorage?.includes(serviceType)
        ? { key: String(key), label: 'First year of storage', amount: null, included: true }
        : {
            key: String(key),
            label: key === cfg.cycleKey ? cfg.cycleLabel : COMPONENT_LABELS[String(key)] ?? String(key),
            amount: (clinic[key] as number | null) ?? null,
          },
    );
    const more = clinic.alsoAdd?.[serviceType];
    if (more) components.push({ key: 'more', ...more });

    const cyclePrice = clinic[cfg.cycleKey] as number | null;
    const priceOnRequest = cyclePrice == null;
    const fromTotal = priceOnRequest
      ? null
      : components.reduce((sum, c) => sum + (c.amount ?? 0), 0);

    return { ...clinic, components, priceOnRequest, fromTotal };
  });
}


export const gbp = (n: number) => `£${Math.round(n).toLocaleString('en-GB')}`;

/** "CRGH (Centre for Reproductive & Genetic Health)" -> "CRGH" */
export const shortName = (c: Clinic) => c.clinicName.split(' (')[0];

/**
 * What a published total leaves out. Clinics publish different things, so a clinic that stays
 * quiet about storage would otherwise just look cheaper. Every price says what is missing.
 */
const MISSING: Record<string, string> = { consultation: 'consultation', storagePerYear: 'storage' };
export function notIncluded(c: PricedClinic, service: ServiceType): string[] {
  if (service === 'fertility' || c.fromTotal === null) return [];
  return ['medication', ...c.components.filter((x) => x.amount === null && !x.included && MISSING[x.key]).map((x) => MISSING[x.key])];
}
export const listed = (words: string[]) => (words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`);

/**
 * What you'd probably pay for one cycle, with medication, a consultation and the first year of storage.
 * Uses the clinic's own average total if it prints one, then its own medication range, then these:
 * medication £500 (HFEA average, low end) to £2,600 (highest clinic list) for egg freezing, and the spread of
 * clinic lists (£700 to £3,250) for IVF and embryos. Consultation and storage use the lowest and highest
 * figures found on UK clinic lists and the HFEA. Checked 16 December 2026.
 */
export const MEDS: Record<'egg-freezing' | 'ivf' | 'embryo', [number, number]> = { 'egg-freezing': [500, 2600], ivf: [700, 3250], embryo: [700, 3250] };
const GAPS: Record<string, [number, number]> = { consultation: [175, 590], storagePerYear: [125, 425] };
const to50 = (n: number) => Math.round(n / 50) * 50;
export interface Estimate { low: number; high: number; own: boolean }
export function fullEstimate(c: PricedClinic, service: ServiceType): Estimate | null {
  if (service === 'fertility' || c.fromTotal === null) return null;
  const own = c.ownTotal?.[service];
  if (own) return { low: own[0], high: own[1], own: true };
  const meds = c.meds ?? MEDS[service];
  const gaps = c.components.filter((x) => x.amount === null && !x.included && GAPS[x.key]).map((x) => GAPS[x.key]);
  const sum = (i: 0 | 1) => c.fromTotal! + meds[i] + gaps.reduce((t, g) => t + g[i], 0);
  return { low: to50(sum(0)), high: to50(sum(1)), own: false };
}

/** Budgets mean the whole bill: a clinic fits if its likely total can come in at or under the limit. */
export const BUDGETS: Record<ServiceType, number[]> = { 'egg-freezing': [4500, 5500, 7000], ivf: [5500, 7000, 9500], embryo: [5500, 7000, 9500], fertility: [200, 300] };
export function fitsBudget(c: PricedClinic, service: ServiceType, max: number): boolean {
  const total = fullEstimate(c, service)?.low ?? c.fromTotal;
  return total !== null && total <= max;
}
export const PLACES = [...new Set(REAL_CLINICS.flatMap((c) => [c.city.split(' &')[0], ...(c.branches ?? [])]))].sort();
export const hfeaNear = (town: string) => `https://www.hfea.gov.uk/choose-a-fertility-clinic/search/results/?location=${encodeURIComponent(town)}&distance=50`;

/** The lowest published "from" total for a service, or null. */
export function lowestPublished(service: ServiceType): PricedClinic | null {
  const priced = getServiceData(service).filter((c) => c.fromTotal !== null);
  return priced.sort((a, b) => a.fromTotal! - b.fromTotal!)[0] ?? null;
}
