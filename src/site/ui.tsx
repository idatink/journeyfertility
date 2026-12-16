import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, Bookmark, ChevronDown, type LucideIcon } from 'lucide-react';
import { Link } from './router';
import { toggleSaved, useSaved } from './saved';

const STROKE = 1.75;

/** How many circles each drawing uses. The drawings themselves live in art.css. */
const ART = { row: 3, pair: 2, trio: 3, cells: 4, cycle: 8, orbit: 2, pulse: 3, meet: 2, many: 7, grow: 4, hold: 4, rise: 2 } as const;
export type ArtName = keyof typeof ART;

/** One drawing from the circle family. It moves only while it is on screen. */
export function Art({ name = 'row', warm }: { name?: ArtName; warm?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => el.classList.toggle('is-away', !e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={box} className={`jf-art${warm ? ' jf-art--warm' : ''}`} data-art={name} aria-hidden="true">
      {Array.from({ length: ART[name] }, (_, i) => <i key={i} />)}
    </div>
  );
}

export const Chevron = () => (
  <svg className="jf-chevron" aria-hidden="true" width="11" height="19" viewBox="0 0 11 19" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    <path d="m1.5 1.5 8 8-8 8" />
  </svg>
);

/** A link inside text or on a card, with an arrow. */
export const Go = ({ to, children }: { to: string; children: ReactNode }) => (
  <Link className="jf-link action" to={to}>
    {children} <ArrowRight size={18} strokeWidth={STROKE} aria-hidden="true" />
  </Link>
);

export const Btn = ({ to, onClick, ink, children, type = 'button' }: { to?: string; onClick?: () => void; ink?: boolean; children: ReactNode; type?: 'button' | 'submit' }) => {
  const cls = `jf-btn action${ink ? ' jf-btn--ink' : ''}`;
  return to ? <Link className={cls} to={to} onClick={onClick}>{children}</Link> : <button type={type} className={cls} onClick={onClick}>{children}</button>;
};

export const Head = ({ title, lead, id }: { title: string; lead?: ReactNode; id?: string }) => (
  <div className="jf-head">
    <h2 className="heading" id={id}>{title}</h2>
    {lead && <p className="lead">{lead}</p>}
  </div>
);

export const Section = ({ children, label, className = '' }: { children: ReactNode; label?: string; className?: string }) => (
  <section className={`jf-section ${className}`} aria-label={label}>{children}</section>
);

export const Disc = ({ icon: Icon }: { icon: LucideIcon }) => (
  <span className="jf-disc"><Icon size={24} strokeWidth={STROKE} aria-hidden="true" /></span>
);

/** The title block at the top of every page except the home page. */
export function PageTop({ title, lead, photo, alt = '', position, children, back }: { title: string; lead?: ReactNode; photo?: string; alt?: string; position?: string; children?: ReactNode; back?: { to: string; label: string } }) {
  return (
    <header className={`top${photo ? ' top--photo' : ''}`}>
      <div className="top__text">
        {back && (
          <Link className="back action" to={back.to}>
            <ArrowLeft size={18} strokeWidth={STROKE} aria-hidden="true" /> {back.label}
          </Link>
        )}
        <h1 className="display">{title}</h1>
        {lead && <p className="lead jf-quiet">{lead}</p>}
        {children}
      </div>
      {photo && <img className="top__photo" src={photo} alt={alt} style={{ objectPosition: position }} />}
    </header>
  );
}

export function Split({ title, lead, action, photo, alt = '', position, flip, art }: { title: string; lead: ReactNode; action?: ReactNode; photo?: string; alt?: string; position?: string; flip?: boolean; art?: ReactNode }) {
  const picture = photo ? <img src={photo} alt={alt} loading="lazy" style={{ objectPosition: position }} /> : <div className="split-art">{art}</div>;
  const text = (
    <div>
      <h2 className="heading">{title}</h2>
      <p className="lead">{lead}</p>
      {action}
    </div>
  );
  return <div className={`jf-split${flip ? ' jf-split--flip' : ''}`}>{flip ? <>{text}{picture}</> : <>{picture}{text}</>}</div>;
}

export function Carousel({ title, lead, wide, children }: { title: string; lead?: string; wide?: boolean; children: ReactNode[] }) {
  const track = useRef<HTMLDivElement>(null);
  const [state, setState] = useState({ seen: 1, start: true, end: false });
  const total = children.length;
  const step = () => {
    const c = track.current?.children;
    return c && c.length > 1 ? (c[1] as HTMLElement).offsetLeft - (c[0] as HTMLElement).offsetLeft : track.current?.clientWidth ?? 300;
  };
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const update = () => {
      const end = el.scrollLeft >= el.scrollWidth - el.clientWidth - 4;
      const seen = end ? total : Math.min(total, Math.max(1, Math.floor((el.scrollLeft + el.clientWidth - 24) / step())));
      setState({ seen, start: el.scrollLeft <= 4, end });
    };
    update();
    el.addEventListener('scroll', update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      el.removeEventListener('scroll', update);
      ro.disconnect();
    };
  }, [total]);
  const move = (d: 1 | -1) => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    track.current?.scrollBy({ left: d * step(), behavior: calm ? 'auto' : 'smooth' });
  };
  return (
    <div className={`jf-carousel${wide ? ' jf-carousel--wide' : ''}`} role="group" aria-label={title}>
      <div className="jf-carousel__top">
        <Head title={title} lead={lead} />
        <div className="jf-carousel__nav">
          <span className="small jf-quiet">{state.seen} of {total}</span>
          <button type="button" className="jf-arrow" aria-label="Previous" disabled={state.start} onClick={() => move(-1)}><ArrowLeft size={20} strokeWidth={STROKE} /></button>
          <button type="button" className="jf-arrow" aria-label="Next" disabled={state.end} onClick={() => move(1)}><ArrowRight size={20} strokeWidth={STROKE} /></button>
        </div>
      </div>
      <div className="jf-carousel__track" ref={track} tabIndex={0} role="region" aria-label={`${title}, scrollable`}>{children}</div>
      <div className="jf-progress" aria-hidden="true"><span style={{ width: `${(state.seen / total) * 100}%` }} /></div>
    </div>
  );
}

export const StepCard = ({ n, of, art, title, body }: { n: number; of: number; art: ArtName; title: string; body: string }) => (
  <article className="jf-card jf-step">
    <Art name={art} />
    <div className="jf-card__body">
      <p className="small jf-step__n">Step {n} of {of}</p>
      <h3 className="card-title">{title}</h3>
      <p className="body jf-quiet">{body}</p>
    </div>
  </article>
);

export const InsightCard = ({ figure, title, source }: { figure: string; title: string; source: ReactNode }) => (
  <article className="jf-card">
    <div className="jf-card__body insight">
      <p className="figure">{figure}</p>
      <h3 className="card-title">{title}</h3>
      <p className="small jf-quiet">{source}</p>
    </div>
  </article>
);

export const GuideCard = ({ to, photo, alt, title, position }: { to: string; photo: string; alt: string; title: string; position?: string }) => (
  <Link className="jf-guide" to={to}>
    <img src={photo} alt={alt} loading="lazy" style={{ objectPosition: position } as CSSProperties} />
    <span className="jf-guide__plate"><span className="action">{title}</span><ArrowRight size={20} strokeWidth={STROKE} aria-hidden="true" /></span>
  </Link>
);

export function More({ items }: { items: { q: string; a: ReactNode }[] }) {
  return (
    <div className="jf-more">
      {items.map((i) => (
        <details key={i.q}>
          <summary className="card-title">{i.q}<ChevronDown size={22} strokeWidth={STROKE} aria-hidden="true" /></summary>
          <div className="more__a body">{i.a}</div>
        </details>
      ))}
    </div>
  );
}

export function Pills<T extends string>({ label, options, value, onChange }: { label: string; options: { id: T; label: string; count?: number }[]; value: T; onChange: (v: T) => void }) {
  const box = useRef<HTMLDivElement>(null);
  // On a phone the row scrolls sideways, so bring the chosen pill into view.
  useEffect(() => {
    const el = box.current;
    const on = el?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (el && on) el.scrollLeft = on.offsetLeft - (el.clientWidth - on.offsetWidth) / 2;
  }, [value]);
  return (
    <div className="jf-pills" role="group" aria-label={label} ref={box}>
      {options.map((o) => (
        <button key={o.id} type="button" className="jf-pill app-pill" aria-pressed={o.id === value} onClick={() => onChange(o.id)}>
          {o.label}{o.count !== undefined && <span>{o.count}</span>}
        </button>
      ))}
    </div>
  );
}

export function SaveButton({ id, name }: { id: string; name: string }) {
  const saved = useSaved().includes(id);
  return (
    <button type="button" className="save action" aria-pressed={saved} aria-label={saved ? `Remove ${name} from saved` : `Save ${name}`} onClick={() => toggleSaved(id)}>
      <Bookmark size={20} strokeWidth={STROKE} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" /> {saved ? 'Saved' : 'Save'}
    </button>
  );
}

/** A result that opens in place to show its detail. */
export function ResultRow({ icon: Icon, meta, title, fact, price, note, children }: { icon: LucideIcon; meta: string; title: string; fact: string; price: string; note?: ReactNode; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <article className={`row${open ? ' row--open' : ''}`}>
      <button type="button" className="jf-row" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span className="jf-row__disc"><Icon size={25} strokeWidth={1.6} aria-hidden="true" /></span>
        <span className="jf-row__text">
          <span className="app-meta">{meta}</span>
          <span className="app-row-title">{title}</span>
          <span className="jf-row__facts app-fact"><span className="jf-quiet">{fact}</span><b>{price}</b>{note && <span className="jf-quiet row__note">{note}</span>}</span>
        </span>
        <Chevron />
      </button>
      {open && <div className="row__detail">{children}</div>}
    </article>
  );
}
