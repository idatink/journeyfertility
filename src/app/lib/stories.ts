/**
 * Real women's fertility journeys, told on video.
 *
 * RULES — every entry must meet all of these before it goes in this file:
 * - Written, signed consent from the woman for the video, her first name (or
 *   "Anonymous"), her age and every line shown on the card. Record where the
 *   consent form is kept in `consentRef`.
 * - The quote is her own words from the video, not a paraphrase.
 * - No clinic is praised or criticised by name unless she chose to, and no
 *   payment or free treatment was given for the story (or it is disclosed).
 * - Nothing on the card predicts anyone else's chances.
 *
 * The homepage section stays hidden until at least one consented story exists.
 * Add `?preview-stories` to any URL to see the cards with clearly marked
 * example content while designing.
 */

export type StoryPath =
  | 'froze-eggs'
  | 'froze-embryos'
  | 'checked-hormones'
  | 'postponed'
  | 'ivf'
  | 'still-deciding';

export interface JourneyStory {
  id: string;
  /** First name, or "Anonymous" */
  name: string;
  /** Her age when the journey started, as she chose to share it */
  ageAtStart: number;
  path: StoryPath;
  /** The question or worry that started it, in her own words. One line. */
  startingQuestion: string;
  /** What she decided, in plain words. One short line. */
  whatSheDid: string;
  /** One short quote from the video, her own words */
  quote: string;
  /** Video length, e.g. "4 min" */
  duration: string;
  /** Thumbnail image path or URL (a frame from the video, with her consent) */
  thumbnail: string;
  /** YouTube video id (unlisted is fine). Loaded only after the visitor clicks play. */
  youtubeId: string;
  /** Captions are required: confirm they're switched on for the video */
  hasCaptions: boolean;
  /** Where the signed consent form is kept */
  consentRef: string;
  /** Must be true for the card to show */
  consented: boolean;
}

export const PATH_LABELS: Record<StoryPath, string> = {
  'froze-eggs': 'Froze her eggs',
  'froze-embryos': 'Froze embryos',
  'checked-hormones': 'Checked her hormones',
  postponed: 'Chose to wait, with yearly checks',
  ivf: 'Had IVF',
  'still-deciding': 'Still deciding',
};

/** Real, consented stories. Empty until the first one is recorded. */
export const STORIES: JourneyStory[] = [];

/**
 * Example content for design previews only (`?preview-stories`). Every card
 * built from these is labelled "Example" in the UI. Never shown otherwise.
 */
export const EXAMPLE_STORIES: JourneyStory[] = [
  {
    id: 'example-1',
    name: 'Example name',
    ageAtStart: 33,
    path: 'checked-hormones',
    startingQuestion: 'Example: “Am I leaving it too late?”',
    whatSheDid: 'Example: had an AMH test, then decided',
    quote: 'Example quote from the video goes here.',
    duration: '4 min',
    thumbnail: '',
    youtubeId: '',
    hasCaptions: true,
    consentRef: 'example',
    consented: true,
  },
  {
    id: 'example-2',
    name: 'Example name',
    ageAtStart: 35,
    path: 'froze-eggs',
    startingQuestion: 'Example: “What does it really cost?”',
    whatSheDid: 'Example: froze her eggs at 35',
    quote: 'Example quote from the video goes here.',
    duration: '6 min',
    thumbnail: '',
    youtubeId: '',
    hasCaptions: true,
    consentRef: 'example',
    consented: true,
  },
  {
    id: 'example-3',
    name: 'Example name',
    ageAtStart: 31,
    path: 'postponed',
    startingQuestion: 'Example: “Do I need to decide now?”',
    whatSheDid: 'Example: chose to wait, with yearly checks',
    quote: 'Example quote from the video goes here.',
    duration: '3 min',
    thumbnail: '',
    youtubeId: '',
    hasCaptions: true,
    consentRef: 'example',
    consented: true,
  },
];
