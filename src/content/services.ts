/**
 * The one place service names and call-to-action labels are defined. Every tab, card, link
 * and button that names a service reads from here.
 */

export type ServiceKey = 'fertility_testing' | 'egg_freezing' | 'embryo_freezing' | 'ivf';

export interface ServiceCopy {
  /** Sentence case, as shown on tabs and headings. */
  name: string;
  /** For use mid-sentence, e.g. "Compare IVF". */
  inSentence: string;
  /** The only label used on links and buttons that open this service's comparison. */
  cta: string;
}

/** In display order. */
export const SERVICES: Record<ServiceKey, ServiceCopy> = {
  fertility_testing: { name: 'Fertility testing', inSentence: 'fertility testing', cta: 'Compare fertility tests' },
  egg_freezing: { name: 'Egg freezing', inSentence: 'egg freezing', cta: 'Compare egg freezing' },
  embryo_freezing: { name: 'Embryo freezing', inSentence: 'embryo freezing', cta: 'Compare embryo freezing' },
  ivf: { name: 'IVF', inSentence: 'IVF', cta: 'Compare IVF clinics' },
};

export const SERVICE_ORDER = Object.keys(SERVICES) as ServiceKey[];
