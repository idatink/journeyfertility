import type { Source } from './nhs';

/**
 * IUI. Prices are for one natural (unstimulated) cycle from each clinic's own page, before donor sperm.
 * They include different things, so they are listed by name and never ranked.
 * Checked 16 December 2026.
 */
export interface IuiPrice { name: string; city: string; price: number; from?: boolean; includes: string; extra: string; average?: string; url: string }
export const IUI_PRICES: IuiPrice[] = [
  { name: 'Bourn Hall Clinic', city: 'Cambridge', price: 1150, includes: 'Scans, tests during treatment, insemination and a pregnancy scan.', extra: 'Medication, a £275 consultation and donor sperm, listed at £1,320 a cycle.', url: 'https://www.bournhall.co.uk/wp-content/uploads/Financial-Information-Bourn-Hall-Fertility-Clinic-02.7.2026.pdf' },
  { name: 'Care Fertility Manchester', city: 'Manchester', price: 1350, includes: 'Nurse planning, scans, insemination, a pregnancy scan or review, and counselling.', extra: 'Donor sperm, a £45 HFEA fee if you use a donor, medication and a £275 consultation.', url: 'https://carefertility.com/hubfs/_Fee%20Schedule%202026%20-%20Care%20Fertility%20Manchester.pdf' },
  { name: 'CREATE Fertility', city: 'London & nationwide', price: 1200, from: true, includes: 'Scans, insemination, a blood pregnancy test and an early scan.', extra: 'Medication, £60 to £200. Donor sperm, about £1,300. Tests before you start.', url: 'https://www.createfertility.co.uk/fertility-treatments/intra-uterine-insemination-iui' },
  { name: 'CRGH', city: 'London', price: 1295, includes: 'Monitoring scans, nurse appointments and insemination.', extra: 'Medication, donor sperm and a £45 HFEA fee if you use a donor.', average: '£3,572 to £4,600', url: 'https://crgh.co.uk/pricelist/' },
  { name: 'Glasgow Centre for Reproductive Medicine', city: 'Glasgow', price: 1515, includes: 'Insemination. The page doesn’t list more.', extra: 'An assessment, from £485. Medication. Donor sperm, £3,990 for two straws in their example.', url: 'https://tfp-fertility.com/en-gb/tfp-gcrm-fertility/fertility-treatment-costs' },
  { name: 'Guy’s & St Thomas’', city: 'London', price: 1200, includes: 'One self-funded IUI cycle. Your costed plan lists the detail.', extra: 'Medication, about £50 to £300. A £300 consultation. Donor sperm and its import fee.', url: 'https://guysandstthomasspecialistcare.co.uk/services/self-funded-fertility-pathway/' },
  { name: 'London Women’s Clinic', city: 'London & nationwide', price: 1050, from: true, includes: 'The page doesn’t say.', extra: 'An assessment, from £570. Donor sperm, not priced on the page.', average: '£1,250', url: 'https://www.londonwomensclinic.com/fertility-treatments/iui-with-donor-sperm/' },
  { name: 'The Evewell', city: 'London', price: 1295, includes: 'Up to three scans.', extra: 'Blood tests, medication and donor sperm.', url: 'https://www.evewell.com/pricing/' },
];

const NICE = 'https://www.nice.org.uk/guidance/ng257/resources/fertility-problems-assessment-and-treatment-pdf-66144022104517';
export const IUI_SOURCES: Source[] = [
  { label: 'HFEA: IUI', url: 'https://www.hfea.gov.uk/treatments/explore-all-treatments/intrauterine-insemination-iui/' },
  { label: 'NICE NG257 (March 2026)', url: NICE },
];
export const DONOR_SOURCES: Source[] = [
  { label: 'HFEA: donor rules', url: 'https://www.hfea.gov.uk/donation/donors/faqs-for-donors-donor-conceived-people-and-their-parents/' },
  { label: 'HFEA: legal parents', url: 'https://www.hfea.gov.uk/treatments/explore-all-treatments/becoming-the-legal-parents-of-your-child/' },
  { label: 'HFEA: home insemination', url: 'https://www.hfea.gov.uk/donation/donors/home-insemination-with-donor-sperm' },
  { label: 'NICE NG257 (March 2026)', url: NICE },
  { label: 'GOV.UK: NHS-funded IVF in England', url: 'https://www.gov.uk/government/publications/nhs-funded-ivf-in-england/nhs-funded-in-vitro-fertilisation-ivf-in-england' },
  { label: 'ITV News survey of NHS areas, November 2026', url: 'https://www.itv.com/news/2026-11-24/lesbian-couples-paying-a-gay-tax-for-fertility-treatment-say-campaigners' },
];
