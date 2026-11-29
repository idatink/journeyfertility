import { useEffect, useRef } from 'react';
import routesMeta from './routes-meta.json';
import { trackPage } from './analytics';

/**
 * Real URLs for each view, so every page can be linked, shared and indexed.
 *
 * The app keeps its existing `viewMode` / `serviceType` state; this module only
 * keeps that state and the address bar in step. That keeps the change small:
 * no component had to be rewritten to get proper URLs.
 */

export type ViewMode = 'home' | 'costings' | 'resources' | 'about' | 'privacy';
export type Service = 'fertility' | 'egg-freezing' | 'ivf' | 'embryo';

const SERVICE_PATHS: Record<Service, string> = {
  fertility: '/fertility-testing',
  'egg-freezing': '/egg-freezing',
  ivf: '/ivf',
  embryo: '/embryo-freezing',
};

const VIEW_PATHS: Record<Exclude<ViewMode, 'costings'>, string> = {
  home: '/',
  resources: '/guides',
  about: '/about',
  privacy: '/privacy',
};

type RouteMeta = { title: string; description: string };
const META = routesMeta.routes as Record<string, RouteMeta>;

export function pathFor(view: ViewMode, service: string): string {
  if (view === 'costings') {
    return SERVICE_PATHS[service as Service] ?? SERVICE_PATHS['egg-freezing'];
  }
  return VIEW_PATHS[view];
}

function normalise(pathname: string): string {
  const trimmed = pathname.replace(/\/index\.html$/, '').replace(/\/+$/, '');
  return trimmed === '' ? '/' : trimmed;
}

export function parsePath(pathname: string): { view: ViewMode; service?: Service } | null {
  const p = normalise(pathname);
  for (const [service, path] of Object.entries(SERVICE_PATHS)) {
    if (p === path) return { view: 'costings', service: service as Service };
  }
  for (const [view, path] of Object.entries(VIEW_PATHS)) {
    if (p === path) return { view: view as ViewMode };
  }
  return null;
}

function setMeta(path: string) {
  const meta = META[path] ?? META['/'];
  document.title = meta.title;
  const desc = document.querySelector('meta[name="description"]');
  if (desc) desc.setAttribute('content', meta.description);
  let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.appendChild(canonical);
  }
  canonical.href = routesMeta.site + (path === '/' ? '/' : path);
}

/** Initial state read from the URL the visitor landed on. */
export function initialRoute(): { view: ViewMode; service: Service } {
  const parsed = typeof window === 'undefined' ? null : parsePath(window.location.pathname);
  return {
    view: parsed?.view ?? 'home',
    service: parsed?.service ?? 'egg-freezing',
  };
}

/**
 * Keeps the address bar, page title and description in step with the view,
 * and makes the browser's back and forward buttons work.
 */
export function useUrlSync(
  view: ViewMode,
  service: string,
  setView: (v: ViewMode) => void,
  setService: (s: Service) => void,
) {
  const first = useRef(true);

  useEffect(() => {
    const path = pathFor(view, service);
    const current = normalise(window.location.pathname);
    if (path !== current) {
      const url = path + window.location.search;
      // The first sync replaces rather than adds, so an unknown URL doesn't leave
      // a dead entry in the history behind the home page.
      if (first.current) window.history.replaceState(null, '', url);
      else window.history.pushState(null, '', url);
    }
    first.current = false;
    setMeta(path);
    trackPage(path, document.title);
  }, [view, service]);

  useEffect(() => {
    const onPop = () => {
      const parsed = parsePath(window.location.pathname);
      setView(parsed?.view ?? 'home');
      if (parsed?.service) setService(parsed.service);
      window.scrollTo(0, 0);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [setView, setService]);
}
