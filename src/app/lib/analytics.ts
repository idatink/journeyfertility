/**
 * Privacy-friendly analytics with GoatCounter (free, no cookies, no personal
 * data stored, so no cookie banner is needed).
 *
 * What we count — anonymous totals only, never who:
 *   - page views, per address (/egg-freezing, /guides…)
 *   - where visitors came from: tagged links like ?ref=whatsapp, or the referring site
 *   - events: persona card chosen, self-assessment finished, story video played,
 *     "Enquire", "HFEA results" and "Visit provider" clicks
 *
 * Setup: create a free account at goatcounter.com with the site code below.
 * Until that account exists, the count requests simply fail and nothing breaks.
 */

export const GOATCOUNTER_CODE = 'journeyfertility';
const ENDPOINT = `https://${GOATCOUNTER_CODE}.goatcounter.com/count`;

type GoatCounter = {
  count: (vars: { path: string; title?: string; referrer?: string; event?: boolean }) => void;
};
declare global {
  interface Window {
    goatcounter?: GoatCounter & { no_onload?: boolean };
  }
}

type Call = { path: string; title?: string; referrer?: string; event?: boolean };
const queue: Call[] = [];
let loaded = false;
let started = false;
let firstPage = true;

function enabled() {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname;
  // Count only the real site, never local development or previews.
  return host === 'journeyfertility.com' || host === 'www.journeyfertility.com';
}

function send(call: Call) {
  if (loaded && window.goatcounter?.count) window.goatcounter.count(call);
  else queue.push(call);
}

/** Load GoatCounter's script once. Pages are counted by hand (single-page app). */
export function startAnalytics() {
  if (started || !enabled()) return;
  started = true;
  window.goatcounter = { ...(window.goatcounter ?? {}), no_onload: true } as Window['goatcounter'];
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://gc.zgo.at/count.js';
  s.dataset.goatcounter = ENDPOINT;
  s.dataset.goatcounterSettings = JSON.stringify({ no_onload: true });
  s.onload = () => {
    loaded = true;
    while (queue.length) send(queue.shift()!);
  };
  document.head.appendChild(s);
  document.addEventListener('click', autoTrackClicks, true);
}

/** Where this visit came from: a tagged link (?ref=whatsapp) wins over the referring site. */
function campaignReferrer(): string | undefined {
  const q = new URLSearchParams(window.location.search);
  const tag = q.get('ref') || q.get('utm_source');
  if (tag) return tag.slice(0, 60);
  return document.referrer || undefined;
}

let lastPath = '';

export function trackPage(path: string, title?: string) {
  if (!enabled() || path === lastPath) return;
  lastPath = path;
  const call: Call = { path, title };
  if (firstPage) {
    call.referrer = campaignReferrer();
    firstPage = false;
  }
  send(call);
}

/** An event, e.g. trackEvent('story-play', 'example-1'). Shown in GoatCounter as "story-play/example-1". */
export function trackEvent(name: string, detail?: string) {
  if (!enabled()) return;
  const path = detail ? `${name}/${detail}` : name;
  send({ path: path.slice(0, 120), title: name, event: true });
}

/** Where on the site a click happened, e.g. "egg-freezing" or "home". */
function section() {
  const p = window.location.pathname.replace(/^\/|\/$/g, '');
  return p || 'home';
}

/**
 * Counts the key click-throughs wherever their buttons appear, without wiring
 * each one by hand. An element can also opt in with data-track="name".
 */
function autoTrackClicks(e: MouseEvent) {
  const el = (e.target as HTMLElement | null)?.closest('a, button') as HTMLElement | null;
  if (!el) return;
  const explicit = el.dataset.track;
  if (explicit) return trackEvent(explicit, section());
  const text = (el.textContent || '').replace(/\s+/g, ' ').trim();
  if (/^Enquire/i.test(text)) return trackEvent('click-enquire', section());
  if (/HFEA results/i.test(text)) return trackEvent('click-hfea-results', section());
  if (/^Visit provider/i.test(text)) return trackEvent('click-test-provider', section());
  if (/^Take the self-assessment/i.test(text)) return trackEvent('quiz-start', section());
}
