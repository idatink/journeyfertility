/**
 * JourneyFertility design-system components (brief section 0b). Colours come only from the
 * theme tokens (ink, stone, white, peach, blush, sky, plus peach-deep and muted-ink for
 * accessible small text); there are no hex values in this file.
 */
import { useId, type ReactNode } from 'react';
import { Link } from 'react-router';
import { ChevronRight, Search, SlidersHorizontal } from 'lucide-react';
import { STAGES, stageHref, type StageId } from '../../content/stages';

/* ------------------------------------------------------------------------------------------ */
/* Motif: three overlapping translucent circles (peach, blush with a light centre, peach) on sky */

const MOTIF_LAYOUTS: { cx: number; cy: number; r: number }[][] = [
  // 0: a gentle row, the default
  [
    { cx: 70, cy: 64, r: 38 },
    { cx: 120, cy: 60, r: 44 },
    { cx: 168, cy: 66, r: 36 },
  ],
  // 1: stacked, rising to the right
  [
    { cx: 86, cy: 84, r: 40 },
    { cx: 124, cy: 58, r: 42 },
    { cx: 160, cy: 36, r: 30 },
  ],
  // 2: a cluster
  [
    { cx: 100, cy: 72, r: 42 },
    { cx: 140, cy: 56, r: 40 },
    { cx: 128, cy: 96, r: 30 },
  ],
  // 3: spread wide, small outer circles
  [
    { cx: 56, cy: 70, r: 28 },
    { cx: 120, cy: 64, r: 48 },
    { cx: 184, cy: 58, r: 28 },
  ],
];

export function Motif({ arrangement = 0, className = '' }: { arrangement?: number; className?: string }) {
  const gid = useId().replace(/:/g, '');
  const [a, b, c] = MOTIF_LAYOUTS[arrangement % MOTIF_LAYOUTS.length];
  return (
    <svg viewBox="0 0 240 128" className={`block w-full bg-sky ${className}`} aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={`${gid}-blush`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" style={{ stopColor: 'var(--white)', stopOpacity: 0.9 }} />
          <stop offset="100%" style={{ stopColor: 'var(--blush)', stopOpacity: 0.85 }} />
        </radialGradient>
      </defs>
      <circle cx={a.cx} cy={a.cy} r={a.r} className="fill-peach" fillOpacity={0.55} />
      <circle cx={b.cx} cy={b.cy} r={b.r} fill={`url(#${gid}-blush)`} />
      <circle cx={c.cx} cy={c.cy} r={c.r} className="fill-peach" fillOpacity={0.55} />
    </svg>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Marker tag: AMH, FSH, LH, Oestradiol */

export function MarkerTag({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full bg-blush/25 px-2.5 py-0.5 text-label font-bold text-peach-deep">
      {children}
    </span>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Segmented chips with counts: "At-home kits 18" / "Clinic checks 24" */

export function SegmentedChips<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { id: T; label: string; count?: number }[];
  value: T;
  onChange: (id: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => {
        const active = o.id === value;
        return (
          <button
            key={o.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(o.id)}
            className={`inline-flex items-center gap-1.5 min-h-11 px-4 rounded-full text-label font-bold transition-colors ${
              active ? 'bg-ink text-white' : 'bg-white text-ink border border-ink/10 hover:border-ink/30'
            }`}
          >
            {o.label}
            {o.count !== undefined && <span className={active ? 'text-white/60' : 'text-muted-ink'}>{o.count}</span>}
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Search pill: white, full radius, icon left, round ink filter button right */

export function SearchPill({
  id,
  label,
  value,
  onChange,
  placeholder,
  onFilter,
  filterLabel = 'Filters',
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  onFilter?: () => void;
  filterLabel?: string;
}) {
  return (
    <div className="flex items-center gap-2 rounded-full bg-white pl-4 pr-1.5 py-1.5 shadow-soft">
      <Search className="w-5 h-5 shrink-0 text-muted-ink" aria-hidden="true" />
      <label htmlFor={id} className="visually-hidden">
        {label}
      </label>
      <input
        id={id}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="flex-1 min-w-0 min-h-11 bg-transparent text-body text-ink placeholder:text-muted-ink focus:outline-none"
      />
      {onFilter && (
        <button
          type="button"
          onClick={onFilter}
          aria-label={filterLabel}
          className="shrink-0 inline-flex items-center justify-center w-11 h-11 rounded-full bg-ink text-white"
        >
          <SlidersHorizontal className="w-5 h-5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* List card: tinted icon circle, label, title, meta line, chevron */

export function ListCard({
  icon,
  tint = 'sky',
  label,
  title,
  meta,
  href,
}: {
  icon: ReactNode;
  tint?: 'sky' | 'blush';
  label: string;
  title: string;
  meta?: ReactNode;
  href: string;
}) {
  const external = /^https?:/.test(href);
  const body = (
    <>
      <span
        className={`shrink-0 w-11 h-11 rounded-full flex items-center justify-center text-ink ${
          tint === 'sky' ? 'bg-sky' : 'bg-blush/40'
        }`}
        aria-hidden="true"
      >
        {icon}
      </span>
      <span className="flex-1 min-w-0">
        <span className="block text-label text-muted-ink">{label}</span>
        <span className="block text-list font-bold text-ink leading-snug">{title}</span>
        {meta && <span className="block text-label text-muted-ink mt-0.5">{meta}</span>}
      </span>
      <ChevronRight className="w-5 h-5 shrink-0 text-muted-ink" aria-hidden="true" />
    </>
  );
  const cls = 'flex items-center gap-3 rounded-card bg-white p-4 hover:shadow-soft transition-shadow';
  return external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
      {body}
      <span className="visually-hidden">(opens in a new tab)</span>
    </a>
  ) : (
    <Link to={href} className={cls}>
      {body}
    </Link>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Feature card: motif on sky, label, card title, marker tags */

export function FeatureCard({
  label,
  title,
  tags,
  href,
  arrangement = 0,
}: {
  label: string;
  title: string;
  tags: string[];
  href: string;
  arrangement?: number;
}) {
  const external = /^https?:/.test(href);
  const inner = (
    <>
      <Motif arrangement={arrangement} className="aspect-[15/8] h-auto" />
      <div className="p-5">
        <p className="text-label text-muted-ink mb-1">{label}</p>
        <h3 className="text-card font-bold text-ink mb-3">{title}</h3>
        <div className="flex flex-wrap gap-1.5">
          {tags.map((t) => (
            <MarkerTag key={t}>{t}</MarkerTag>
          ))}
        </div>
      </div>
    </>
  );
  const cls = 'block overflow-hidden rounded-card bg-white';
  return external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
      {inner}
      <span className="visually-hidden">(opens in a new tab)</span>
    </a>
  ) : (
    <Link to={href} className={cls}>
      {inner}
    </Link>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Stage tiles: four in a row on desktop, stacked full width on mobile */

const SWATCH: Record<string, string> = {
  sky: 'bg-sky',
  peach: 'bg-peach',
  blush: 'bg-blush',
  stone: 'bg-stone border border-ink/20',
};

export function StageTiles({ selected = null, label = 'Life stages' }: { selected?: StageId | null; label?: string }) {
  return (
    <ul aria-label={label} className="grid grid-cols-1 lg:grid-cols-4 gap-3">
      {STAGES.map((s) => {
        const active = s.id === selected;
        return (
          <li key={s.id}>
            <Link
              to={stageHref(s)}
              aria-current={active ? 'true' : undefined}
              className={`flex lg:flex-col lg:items-start items-center gap-3 lg:gap-4 h-full min-h-14 rounded-card bg-white p-4 lg:p-5 border-2 transition-colors ${
                active ? 'border-ink' : 'border-transparent hover:border-ink/20'
              }`}
            >
              <span className={`shrink-0 w-8 h-8 lg:w-10 lg:h-10 rounded-full ${SWATCH[s.swatch]}`} aria-hidden="true" />
              <span className="flex-1">
                <span className="block text-list lg:text-card font-bold text-ink leading-tight">{s.title}</span>
                <span className="block text-label text-muted-ink mt-0.5">{s.subtitle}</span>
              </span>
              <ChevronRight className="lg:hidden w-5 h-5 shrink-0 text-muted-ink" aria-hidden="true" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Stacked cost bar: Treatment peach / Meds blush / Storage sky / Travel ink at 25% (abroad only) */

export type CostPart = 'treatment' | 'meds' | 'storage' | 'travel';

const COST_PART: Record<CostPart, { label: string; className: string }> = {
  treatment: { label: 'Treatment', className: 'bg-peach' },
  meds: { label: 'Meds', className: 'bg-blush' },
  storage: { label: 'Storage', className: 'bg-sky' },
  travel: { label: 'Travel', className: 'bg-ink/25' },
};

export function CostBar({ parts }: { parts: { part: CostPart; gbp: number }[] }) {
  const shown = parts.filter((p) => p.gbp > 0);
  const total = shown.reduce((sum, p) => sum + p.gbp, 0);
  if (!total) return null;
  return (
    <div>
      <div className="flex h-2.5 rounded-full overflow-hidden bg-stone" aria-hidden="true">
        {shown.map((p) => (
          <span key={p.part} className={COST_PART[p.part].className} style={{ width: `${(p.gbp / total) * 100}%` }} />
        ))}
      </div>
      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-label text-muted-ink">
        {shown.map((p) => (
          <li key={p.part} className="inline-flex items-center gap-1.5">
            <span className={`w-2.5 h-2.5 rounded-full ${COST_PART[p.part].className}`} aria-hidden="true" />
            {COST_PART[p.part].label} £{p.gbp.toLocaleString('en-GB')}
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Plain-words explainer card: sky, title, up to two sentences, three peach-bulleted steps */

export function ExplainerCard({
  title,
  body,
  steps,
}: {
  title: string;
  body: string;
  steps: { text: string; href?: string }[];
}) {
  return (
    <div className="rounded-card bg-sky p-6">
      <h2 className="text-card font-bold text-ink mb-2">{title}</h2>
      <p className="text-body text-ink/80 mb-4">{body}</p>
      <ul className="space-y-2">
        {steps.slice(0, 3).map((s) => (
          <li key={s.text} className="flex items-start gap-2.5 text-body text-ink">
            <span className="mt-2 w-2 h-2 shrink-0 rounded-full bg-peach" aria-hidden="true" />
            {s.href ? (
              <Link to={s.href} className="underline underline-offset-2 hover:no-underline">
                {s.text}
              </Link>
            ) : (
              <span>{s.text}</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Pill buttons: primary is ink with white text (never white on peach or blush) */

export const pillPrimary =
  'inline-flex items-center justify-center gap-2 min-h-12 px-7 rounded-full bg-ink text-white font-bold hover:bg-ink/90';
export const pillSecondary =
  'inline-flex items-center justify-center gap-2 min-h-12 px-7 rounded-full border border-ink/25 bg-white text-ink font-bold hover:border-ink/50';
