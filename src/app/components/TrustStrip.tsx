import { Building2, BookOpenCheck, Landmark, PoundSterling } from 'lucide-react';
import { SITE } from '../lib/site';

/**
 * Trust, where the decision happens. Each point is a promise the product keeps elsewhere in
 * the code (real prices only, NICE and HFEA as sources, NHS routes explained).
 */
const POINTS = [
  { icon: Building2, label: `Non-profit, built by ${SITE.founder}` },
  { icon: BookOpenCheck, label: 'Based on NICE and HFEA guidance' },
  { icon: Landmark, label: 'Explains your NHS options' },
  { icon: PoundSterling, label: 'Only real published prices' },
];

export function TrustStrip() {
  return (
    <ul className="rounded-card bg-white p-4 md:p-5 grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-4">
      {POINTS.map(({ icon: Icon, label }) => (
        <li key={label} className="flex items-center gap-2.5">
          <span className="shrink-0 w-11 h-11 rounded-full bg-sky flex items-center justify-center text-ink">
            <Icon className="w-4 h-4" aria-hidden="true" />
          </span>
          <span className="text-label font-bold text-ink leading-snug">{label}</span>
        </li>
      ))}
    </ul>
  );
}
