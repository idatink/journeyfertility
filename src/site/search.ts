import type { PricedClinic } from './data/clinics';
import { ARTICLES, type Article } from './data/guides';

/** Everyday words people type, and the words our pages use for the same thing. */
const ALSO: Record<string, string> = {
  lesbian: 'same-sex', gay: 'lgbtq', queer: 'lgbtq', lgbt: 'lgbtq', trans: 'lgbtq', 'same sex': 'same-sex', solo: 'single', insemination: 'iui', inseminate: 'iui',
  doctor: 'gp', infertile: 'trying', infertility: 'trying', conceive: 'trying', ttc: 'trying', spain: 'abroad', greece: 'abroad', czechia: 'abroad', prague: 'abroad', europe: 'abroad',
  price: 'cost', prices: 'cost', costs: 'cost', drugs: 'medication', medicine: 'medication', egg: 'egg', eggs: 'egg', embryos: 'embryo',
};
const plain = (s: string) => s.toLowerCase().replace(/[’']/g, '').replace(/\s+/g, ' ').trim();
const STOP = new Set(['a', 'an', 'the', 'for', 'of', 'to', 'in', 'and', 'or', 'my', 'i', 'we', 'is', 'on', 'with', 'how', 'do', 'what', 'near', 'me', 'clinic', 'clinics']);

export function words(text: string): string[] {
  let t = plain(text);
  for (const [k, v] of Object.entries(ALSO)) if (k.includes(' ')) t = t.replace(k, v);
  const all = t.split(/[\s,]+/).filter(Boolean).map((w) => ALSO[w] ?? w);
  const kept = all.filter((w) => !STOP.has(w));
  return kept.length ? kept : all;
}

/** Whole words for short ones ("ivf", "gp"), the start of a word for the rest ("freez" finds "freezing"). */
export const has = (hay: string, w: string) => new RegExp(`(^|[^a-z0-9])${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}${w.length < 4 ? 's?([^a-z0-9]|$)' : ''}`).test(hay);

export interface PageHit { to: string; title: string; meta: string; note: string; words: string }

const rank = (title: string, summary: string, rest: string, ws: string[]) => {
  let score = 0;
  for (const w of ws) {
    if (has(title, w)) score += 6;
    else if (has(summary, w)) score += 3;
    else if (has(rest, w)) score += 1;
    else return 0;
  }
  return score;
};

const BODY = new Map(ARTICLES.map((a) => [a.id, plain(a.sections.map((s) => `${s.heading} ${s.body.join(' ')}`).join(' '))]));

/** Reads the whole guide, best matches first. */
export function findGuides(text: string): Article[] {
  const ws = words(text);
  if (!ws.length) return ARTICLES;
  return ARTICLES.map((a) => ({ a, s: rank(plain(a.title), plain(`${a.category} ${a.excerpt}`), BODY.get(a.id)!, ws) }))
    .filter((x) => x.s > 0).sort((x, y) => y.s - x.s).map((x) => x.a);
}

export function findPages(text: string, pages: PageHit[]): PageHit[] {
  const ws = words(text);
  if (!ws.length) return [];
  return pages.map((p) => ({ p, s: rank(plain(p.title), plain(p.words), '', ws) })).filter((x) => x.s > 0).sort((x, y) => y.s - x.s).map((x) => x.p);
}

/** A clinic matches on its name, its main city, its other branches and how it is funded. */
export function clinicMatches(c: PricedClinic, fundingText: string, text: string): boolean {
  const ws = words(text);
  const hay = plain(`${c.clinicName} ${c.city} ${(c.branches ?? []).join(' ')} ${fundingText}`);
  return ws.every((w) => has(hay, w));
}

/** The branch that made a clinic match, so the row can say why it is there. */
export function branchFor(c: PricedClinic, text: string): string | undefined {
  const ws = words(text);
  if (!ws.length || ws.some((w) => has(plain(c.city), w))) return undefined;
  return c.branches?.find((b) => ws.some((w) => has(plain(b), w)));
}
