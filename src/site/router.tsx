import { createContext, useCallback, useContext, useEffect, useMemo, useState, type AnchorHTMLAttributes, type ReactNode } from 'react';
import routesMeta from '../app/lib/routes-meta.json';
import { trackPage } from '../app/lib/analytics';

/**
 * A small router. The live site uses real addresses (/egg-freezing). The design preview has no
 * server, so it keeps the page in a plain hash instead (#egg-freezing).
 */
const PREVIEW = import.meta.env.VITE_PREVIEW === '1';

export interface Place {
  path: string;
  query: URLSearchParams;
}

const normalise = (p: string) => p.replace(/\/index\.html$/, '').replace(/\/+$/, '') || '/';
const toHash = (path: string) => (path === '/' ? 'home' : path.slice(1).replace(/\//g, '--'));
const fromHash = (hash: string) => {
  const h = hash.replace(/^#/, '');
  return !h || h === 'home' ? '/' : `/${h.replace(/--/g, '/')}`;
};

function read(): Place {
  if (PREVIEW) return { path: fromHash(window.location.hash), query: new URLSearchParams() };
  return { path: normalise(window.location.pathname), query: new URLSearchParams(window.location.search) };
}

const Ctx = createContext<{ place: Place; go: (to: string) => void }>({ place: { path: '/', query: new URLSearchParams() }, go: () => {} });
export const useRouter = () => useContext(Ctx);

type Meta = { title: string; description: string };
const META = routesMeta.routes as Record<string, Meta>;

function setMeta(path: string) {
  const meta = META[path] ?? META['/'];
  document.title = meta.title;
  document.querySelector('meta[name="description"]')?.setAttribute('content', meta.description);
  let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.rel = 'canonical';
    document.head.appendChild(link);
  }
  link.href = routesMeta.site + path;
}

export function Router({ children }: { children: ReactNode }) {
  const [place, setPlace] = useState<Place>(read);

  const go = useCallback((to: string) => {
    const [rawPath, search = ''] = to.split('?');
    const next = { path: normalise(rawPath), query: new URLSearchParams(search) };
    if (PREVIEW) window.history.pushState(null, '', `#${toHash(next.path)}`);
    else window.history.pushState(null, '', to);
    setPlace(next);
    window.scrollTo(0, 0);
    // Screen readers and keyboards start at the top of the new page.
    requestAnimationFrame(() => document.getElementById('main')?.focus({ preventScroll: true }));
  }, []);

  useEffect(() => {
    const onMove = () => setPlace(read());
    window.addEventListener('popstate', onMove);
    window.addEventListener('hashchange', onMove);
    return () => {
      window.removeEventListener('popstate', onMove);
      window.removeEventListener('hashchange', onMove);
    };
  }, []);

  useEffect(() => {
    setMeta(place.path);
    trackPage(place.path, document.title);
  }, [place.path]);

  const value = useMemo(() => ({ place, go }), [place, go]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function Link({ to, onClick, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }) {
  const { go } = useRouter();
  return (
    <a
      {...rest}
      href={PREVIEW ? `#${toHash(normalise(to.split('?')[0]))}` : to}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        // The question and support pages are plain HTML in /public, so let the browser open them.
        if (/-(questions|support|worries)\/?$/.test(to)) return;
        e.preventDefault();
        go(to);
      }}
    />
  );
}
