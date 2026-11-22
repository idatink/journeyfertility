/**
 * The four life stages behind "Where are you right now?". The home page tiles, the /search
 * page tiles and the persona examples all read from here.
 */
import type { ServiceKey } from './services';

export type StageId = 'just-checking' | 'freezing' | 'ivf' | 'not-sure';

export interface Stage {
  id: StageId;
  title: string;
  subtitle: string;
  /** Colour swatch, as a design-system token name. */
  swatch: 'sky' | 'peach' | 'blush' | 'stone';
  /** The comparison this stage opens on /search. Not sure yet has none. */
  service: ServiceKey | null;
  /** Things people at this stage say. Shown on /search as examples, without ages. */
  examples: { text: string; service: ServiceKey }[];
}

export const STAGES: Stage[] = [
  {
    id: 'just-checking',
    title: 'Just checking',
    subtitle: 'Early hormone tracking',
    swatch: 'sky',
    service: 'fertility_testing',
    examples: [
      { text: "I'm not sure about kids yet, but I want to check where I stand.", service: 'fertility_testing' },
      { text: "I'm single and want to keep my options open.", service: 'fertility_testing' },
    ],
  },
  {
    id: 'freezing',
    title: 'Freezing my eggs',
    subtitle: 'Now or someday',
    swatch: 'peach',
    service: 'egg_freezing',
    examples: [
      { text: 'I might freeze my eggs someday.', service: 'egg_freezing' },
      { text: 'I want kids, just not right now.', service: 'egg_freezing' },
      { text: 'I want more kids and to freeze embryos, and keep an eye on my hormones.', service: 'embryo_freezing' },
    ],
  },
  {
    id: 'ivf',
    title: 'Starting IVF',
    subtitle: 'Clinics and full costs',
    swatch: 'blush',
    service: 'ivf',
    examples: [
      { text: "We've been trying for a baby without success.", service: 'ivf' },
      { text: "We're a same-sex couple ready to start our family.", service: 'ivf' },
      { text: "I'd love to have more kids soon.", service: 'ivf' },
      { text: "We have a child, but a second isn't happening.", service: 'ivf' },
    ],
  },
  {
    id: 'not-sure',
    title: 'Not sure yet',
    subtitle: 'Talk it through',
    swatch: 'stone',
    service: null,
    examples: [],
  },
];

export const STAGE_IDS = STAGES.map((s) => s.id);

export const isStageId = (v: string | null): v is StageId => !!v && (STAGE_IDS as string[]).includes(v);

/** The stage a service belongs to, for preselecting a tile from a service link. */
export const stageForService = (service: ServiceKey): StageId =>
  service === 'fertility_testing' ? 'just-checking' : service === 'ivf' ? 'ivf' : 'freezing';

/** Where a stage tile leads: /search with the stage (and its comparison) preselected. */
export const stageHref = (stage: Stage) =>
  `/search?${new URLSearchParams(stage.service ? { stage: stage.id, service: stage.service } : { stage: stage.id })}`;
