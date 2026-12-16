import hero from '../assets/hero.jpg';
import sky from '../assets/photos/egg-freezing-card.jpg';
import light from '../assets/photos/fertility-testing-card.jpg';
import resting from '../assets/embryofreezehero.jpg';
import flower from '../assets/eggfreezinghero.jpg';
import wall from '../assets/photos/story-1.jpg';
import sunset from '../assets/photos/story-4.jpg';

/**
 * Portraits only. No babies, children or pregnancy: many readers are struggling to conceive,
 * and those images can hurt beside testing and IVF.
 */
export const PHOTO = {
  hero: { photo: hero, alt: 'A woman in golden evening light', position: '50% 25%' },
  sky: { photo: sky, alt: 'A woman looking up at a clear blue sky', position: '50% 55%' },
  light: { photo: light, alt: 'A woman in warm window light', position: '60% 45%' },
  resting: { photo: resting, alt: 'A woman resting in soft light', position: '60% 70%' },
  flower: { photo: flower, alt: 'A woman holding a flower to her face', position: '50% 62%' },
  wall: { photo: wall, alt: 'A woman standing by a sunlit wall', position: '65% 45%' },
  sunset: { photo: sunset, alt: 'Two women holding hands at sunset', position: '50% 50%' },
} as const;
