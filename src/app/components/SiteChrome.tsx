import { useEffect, useState } from 'react';
import { Link, NavLink as RouterNavLink, useLocation } from 'react-router';
import { BookOpen, Bookmark, Menu, Scale, Search, User, X } from 'lucide-react';
import { FOOTER_NAV, HEADER_NAV, MOBILE_MENU_EXTRA, SITE, TAB_BAR } from '../lib/site';
import { UK_GUIDANCE } from '../../config/countries';

/**
 * Small uppercase label above headings. One style for every page: 13px, 700, 0.12em tracking.
 * The brief asks for Peach, but Peach text at 13px is 2.9:1 on stone, so the darker peach is used.
 */
export function Eyebrow({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`text-eyebrow font-bold uppercase text-peach-deep mb-3 ${className}`}>
      {children}
    </div>
  );
}

/** "Guidance based on NICE fertility guidelines and HFEA data, last reviewed {date}", from config. */
export function GuidelinesNote({ className = '', tone = 'light' }: { className?: string; tone?: 'light' | 'dark' }) {
  const link =
    tone === 'dark'
      ? 'hit-area underline underline-offset-2 hover:text-white'
      : 'hit-area font-bold text-peach-deep underline underline-offset-2';
  const [nice, hfea] = UK_GUIDANCE.sources;
  return (
    <p className={className}>
      Guidance based on{' '}
      <a href={nice.url} target="_blank" rel="noopener noreferrer" className={link}>
        NICE fertility guidelines
      </a>{' '}
      and{' '}
      <a href={hfea.url} target="_blank" rel="noopener noreferrer" className={link}>
        HFEA data
      </a>
      , last reviewed {UK_GUIDANCE.lastReviewed}.
    </p>
  );
}

const headerLinks = HEADER_NAV.filter((l) => l.live);
const mobileLinks = [...headerLinks, ...MOBILE_MENU_EXTRA.filter((l) => l.live)];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center min-h-11 px-1 rounded-md ${isActive ? 'text-ink font-bold' : 'text-muted-ink hover:text-ink'}`;

  return (
    <header className="border-b border-sky/20">
      <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center min-h-11 text-xl font-bold tracking-tight text-ink hover:opacity-80 transition-opacity rounded-md"
        >
          JourneyFertility
        </Link>

        <nav aria-label="Main" className="hidden md:flex items-center gap-6">
          {headerLinks.map((l) => (
            <RouterNavLink key={l.to} to={l.to} end={l.to.startsWith('/#')} className={linkClass}>
              {l.to === '/sign-in' && <User className="w-4 h-4 mr-1" />}
              {l.label}
            </RouterNavLink>
          ))}
        </nav>

        <button
          type="button"
          className="md:hidden inline-flex items-center justify-center w-11 h-11 -mr-2 rounded-md"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {open && (
        <nav id="mobile-menu" aria-label="Main" className="md:hidden border-t border-sky/20 px-6 py-2 flex flex-col">
          {mobileLinks.map((l) => (
            <RouterNavLink key={l.to} to={l.to} className={linkClass}>
              {l.label}
            </RouterNavLink>
          ))}
        </nav>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="bg-ink text-stone mt-12 md:mt-20">
      <div className="max-w-7xl mx-auto px-6 py-8 md:py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-4 md:gap-8 mb-6 md:mb-8">
          {FOOTER_NAV.map((group) => {
            const links = group.links.filter((l) => l.live);
            if (!links.length) return null;
            return (
              <div key={group.heading}>
                <h2 className="text-base font-bold mb-1 md:mb-3">{group.heading}</h2>
                <ul className="text-stone/80">
                  {links.map((l) => (
                    <li key={l.to}>
                      <Link to={l.to} className="inline-flex items-center min-h-11 hover:text-white rounded">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        <div className="border-t border-stone/20 pt-6 md:pt-8 text-center text-stone/80 text-sm space-y-2">
          <GuidelinesNote tone="dark" />
          <p>
            {SITE.name} is a non-profit comparison service, not a clinic, founded by {SITE.founder}. We do not
            provide treatment or act for any clinic, in the UK or abroad. Nothing here is medical advice. © 2026{' '}
            {SITE.name}.
          </p>
        </div>
      </div>
    </footer>
  );
}

/**
 * Scroll to the top on every route change, as a full page load would. A link with a hash, such
 * as /#compare from the nav, scrolls to that section instead.
 */
export function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      // Wait a frame so a page that has just loaded has rendered its sections.
      const id = decodeURIComponent(hash.slice(1));
      requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
      return;
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

const TAB_ICONS = { search: Search, compare: Scale, saved: Bookmark, learn: BookOpen, you: User };

/**
 * Mobile bottom tab bar (design system 0b). Active: ink icon and label. Inactive: ink at 70%
 * (the brief's 40% is 2.3:1, below the 4.5:1 that text needs). Tabs are at least 44px tall and
 * the bar pads for the iPhone home indicator.
 */
export function TabBar() {
  const { pathname, hash } = useLocation();
  const tabs = TAB_BAR.filter((t) => t.live);
  const isActive = (to: string) => {
    if (to.startsWith('/#')) return pathname === '/' && hash === to.slice(1);
    return pathname === to || pathname.startsWith(`${to}/`);
  };
  return (
    <nav
      aria-label="Quick links"
      className="md:hidden fixed inset-x-0 bottom-0 z-40 border-t border-ink/10 bg-white/95 backdrop-blur pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="flex">
        {tabs.map((t) => {
          const Icon = TAB_ICONS[t.icon];
          const active = isActive(t.to);
          return (
            <li key={t.to} className="flex-1">
              <Link
                to={t.to}
                aria-current={active ? 'page' : undefined}
                className={`flex flex-col items-center justify-center gap-0.5 min-h-14 text-label ${
                  active ? 'text-ink font-bold' : 'text-muted-ink'
                }`}
              >
                <Icon className="w-5 h-5" aria-hidden="true" />
                {t.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
