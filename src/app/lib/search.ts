/**
 * Shared vocabulary for clinic search: the /api/search function validates against these
 * allowlists, the /search page renders its filters from them, and db/seed.ts uses the
 * city-to-region table. One source so the three cannot drift.
 */

import { SERVICES, SERVICE_ORDER, type ServiceKey } from '../../content/services';
import type { ClinicCountry, Location } from '../../config/countries';

export { ABROAD_COUNTRIES, LOCATIONS, LOCATION_LABELS } from '../../config/countries';
export type { AbroadCountry, ClinicCountry, Location } from '../../config/countries';

export const SEARCH_SERVICES = SERVICE_ORDER as readonly ServiceKey[];
export type SearchService = ServiceKey;

export const SERVICE_LABELS = Object.fromEntries(SERVICE_ORDER.map((k) => [k, SERVICES[k].name])) as Record<
  SearchService,
  string
>;

/** Service names for use mid-sentence, e.g. "Compare IVF". */
export const SERVICE_NAMES = Object.fromEntries(SERVICE_ORDER.map((k) => [k, SERVICES[k].inSentence])) as Record<
  SearchService,
  string
>;

/** The only CTA label for each service. */
export const SERVICE_CTAS = Object.fromEntries(SERVICE_ORDER.map((k) => [k, SERVICES[k].cta])) as Record<
  SearchService,
  string
>;

/** The site's older service ids, used by the home page tabs and existing components. */
export type LegacyService = 'egg-freezing' | 'embryo' | 'ivf' | 'fertility';

export const FROM_LEGACY: Record<LegacyService, SearchService> = {
  'egg-freezing': 'egg_freezing',
  embryo: 'embryo_freezing',
  ivf: 'ivf',
  fertility: 'fertility_testing',
};

export const TO_LEGACY: Record<SearchService, LegacyService> = {
  egg_freezing: 'egg-freezing',
  embryo_freezing: 'embryo',
  ivf: 'ivf',
  fertility_testing: 'fertility',
};

export const SEARCH_SORTS = ['price_asc', 'price_desc', 'name'] as const;
export type SearchSort = (typeof SEARCH_SORTS)[number];

export const SORT_LABELS: Record<SearchSort, string> = {
  price_asc: 'Price, low to high',
  price_desc: 'Price, high to low',
  name: 'Clinic name',
};

/** UK nations and English regions (ITL1). Slugs are the API values. */
export const REGIONS = [
  { slug: 'london', label: 'London' },
  { slug: 'south-east', label: 'South East' },
  { slug: 'east-of-england', label: 'East of England' },
  { slug: 'east-midlands', label: 'East Midlands' },
  { slug: 'north-west', label: 'North West' },
  { slug: 'north-east', label: 'North East' },
  { slug: 'yorkshire-and-the-humber', label: 'Yorkshire and the Humber' },
  { slug: 'scotland', label: 'Scotland' },
  { slug: 'wales', label: 'Wales' },
] as const;
export type RegionSlug = (typeof REGIONS)[number]['slug'];

export const REGION_LABELS = Object.fromEntries(REGIONS.map((r) => [r.slug, r.label])) as Record<
  RegionSlug,
  string
>;

/**
 * Region for each city as the clinic data names it. "Nationwide" groups are filed under the
 * city the data gives for their main site.
 */
export const CITY_REGION: Record<string, RegionSlug> = {
  London: 'london',
  'London & nationwide': 'london',
  Manchester: 'north-west',
  'Nottingham & nationwide': 'east-midlands',
  Nottingham: 'east-midlands',
  Cambridge: 'east-of-england',
  Cheshunt: 'east-of-england',
  Oxford: 'south-east',
  Kent: 'south-east',
  Maidenhead: 'south-east',
  Southampton: 'south-east',
  Brighton: 'south-east',
  Glasgow: 'scotland',
  Liverpool: 'north-west',
  Leeds: 'yorkshire-and-the-humber',
  Newcastle: 'north-east',
  Cardiff: 'wales',
};

/** "Up to £X" options per service, from the upper bounds of the old budget brackets. */
export const BUDGET_OPTIONS: Record<SearchService, number[]> = {
  egg_freezing: [3500, 4500, 6000, 8000],
  embryo_freezing: [4000, 6000, 8000],
  ivf: [5000, 7500, 10000],
  fertility_testing: [200, 300, 500],
};

export const MAX_BUDGET_LIMIT = 100000;

export interface SearchResult {
  slug: string;
  name: string;
  city: string;
  /** 'abroad' for clinics outside the UK. */
  region: RegionSlug | 'abroad';
  country: ClinicCountry;
  published_price_gbp: number | null;
  price_includes: string | null;
  price_excludes: string | null;
  medication_estimate_gbp: number | null;
  annual_storage_gbp: number | null;
  first_year_storage_included: boolean;
  all_in_estimate_gbp: number | null;
  /** which parts went into all_in_estimate_gbp, for the tooltip */
  all_in_parts: ('published_price' | 'medication' | 'one_year_storage' | 'travel' | 'egg_shipping')[];
  price_source_url: string | null;
  price_checked_label: string | null;
  /** HFEA, UK clinics only. */
  success_rate: { rate_percent: number; age_band: string; period: string } | null;

  /* Clinics abroad. Null for UK clinics. */
  travel_included: boolean | null;
  travel_estimate_gbp: number | null;
  egg_shipping_gbp: number | null;
  converted_from: { currency: 'EUR' | 'CZK'; amount: number; on: string } | null;
  /** Shown under the national average, never used to rank or sort. */
  clinic_reported_success: { rate_percent: number; age_band: string; year: number; url: string } | null;
}

export type { Location as SearchLocation };

export interface SearchResponse {
  service: SearchService;
  count: number;
  results: SearchResult[];
}
