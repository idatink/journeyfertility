/**
 * Countries whose official guidance the site follows. Only add a country once its guidance has
 * actually been reviewed: the footer and every guide page say what is listed here.
 */

export interface GuidelineSource {
  body: string;
  title: string;
  url: string;
}

export interface CountryGuidance {
  code: string;
  name: string;
  live: boolean;
  sources: GuidelineSource[];
  /** When the guidance on the site was last checked against these sources. */
  lastReviewed: string;
}

export const COUNTRIES: CountryGuidance[] = [
  {
    code: 'GB',
    name: 'United Kingdom',
    live: true,
    sources: [
      {
        body: 'NICE',
        title: 'Fertility problems: assessment and treatment (NG257)',
        url: 'https://www.nice.org.uk/guidance/ng257',
      },
      {
        body: 'HFEA',
        title: 'Human Fertilisation and Embryology Authority',
        url: 'https://www.hfea.gov.uk/',
      },
    ],
    lastReviewed: '{{date}}',
  },
];

export const LIVE_COUNTRIES = COUNTRIES.filter((c) => c.live);
export const UK_GUIDANCE = COUNTRIES.find((c) => c.code === 'GB')!;

/* ------------------------------------------------------------------------------------------ */
/* Clinics abroad (decision Nov 2026). v1 covers Spain, Greece and Czechia only.              */

export const CLINIC_COUNTRIES = ['United Kingdom', 'Spain', 'Greece', 'Czechia'] as const;
export type ClinicCountry = (typeof CLINIC_COUNTRIES)[number];

/** The country filter shown when "Abroad" is chosen. Exact names; do not add others. */
export const ABROAD_COUNTRIES = ['Spain', 'Greece', 'Czechia'] as const satisfies readonly ClinicCountry[];
export type AbroadCountry = (typeof ABROAD_COUNTRIES)[number];

export const LOCATIONS = ['anywhere', 'uk', 'abroad'] as const;
export type Location = (typeof LOCATIONS)[number];
export const LOCATION_LABELS: Record<Location, string> = { anywhere: 'Anywhere', uk: 'UK', abroad: 'Abroad' };

/**
 * Where success data comes from in each country. Only the UK (HFEA) publishes clinic-by-clinic
 * rates; for Spain and Czechia the site shows the official national average by age, and for
 * Greece nothing unless a published national figure is found.
 *
 * `byAge` stays empty until the figures have been read from the source: never type a number
 * here that has not been checked against `url` for `year`.
 */
export interface NationalSuccessSource {
  country: ClinicCountry;
  /** Shown next to every figure, linked to `url`. */
  label: string;
  /** Null where there is no published source. Then no figure is shown. */
  url: string | null;
  /** The data year of the figures in byAge. */
  year: number | null;
  byAge: { ageBand: string; ratePercent: number }[];
}

export const NATIONAL_SUCCESS: Record<AbroadCountry, NationalSuccessSource> = {
  Spain: {
    country: 'Spain',
    label: 'Spain national average (Registro SEF)',
    // Registro Nacional de Actividad, Registro SEF: the Ministry of Health's official register.
    url: 'https://cnrha.sanidad.gob.es/registros/actividades.htm',
    year: null,
    byAge: [],
  },
  Greece: {
    country: 'Greece',
    label: 'Greece: no published national figure',
    url: null,
    year: null,
    byAge: [],
  },
  Czechia: {
    country: 'Czechia',
    label: 'Czechia national average (ÚZIS)',
    // Yearbook of the National Registry of Reproductive Health, assisted reproduction module, 2021 to 2023.
    url: 'https://www.uzis.cz/res/f/008464/asistreprodukce2023.pdf',
    year: null,
    byAge: [],
  },
};
