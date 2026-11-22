import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Building2, ChevronDown, ChevronRight, MapPin, PoundSterling } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { ServiceExplainer } from '../components/ServiceExplainer';
import { TrustStrip } from '../components/TrustStrip';
import { Eyebrow } from '../components/SiteChrome';
import { Motif, StageTiles, pillPrimary, pillSecondary } from '../components/ds';
import { COVERAGE, REAL_CLINICS } from '../data/clinics';
import {
  BUDGET_OPTIONS,
  LOCATIONS,
  LOCATION_LABELS,
  SEARCH_SERVICES,
  SERVICE_CTAS,
  SERVICE_LABELS,
  TO_LEGACY,
  type Location,
  type SearchService,
} from '../lib/search';
import { FAQS, SITE } from '../lib/site';

/** Stable paths so index.html can preload the hero before any JavaScript runs. */
const HERO = {
  avif: '/hero/hero-400.avif 400w, /hero/hero-736.avif 736w',
  webp: '/hero/hero-400.webp 400w, /hero/hero-736.webp 736w',
  jpg: '/hero/hero-400.jpg 400w, /hero/hero-736.jpg 736w',
};
const HERO_SIZES = '(min-width: 1024px) 40vw, 100vw';

/** Guide entry points. Each card's visual is the three-circle motif in a different arrangement. */
const GUIDE_TOPICS = [
  { label: 'Thinking about freezing your eggs', to: '/guides/egg-freezing' },
  { label: 'Understanding your fertility', to: '/guides/fertility-testing' },
  { label: 'Considering IVF', to: '/guides/ivf' },
  { label: 'Working out what it costs', to: '/guides/costs-and-planning' },
] as const;

/** The three most-asked questions; the rest live on /faqs. */
const HOME_FAQS = [0, 3, 6].map((i) => FAQS[i]);

const searchUrl = (service: SearchService, extra: Record<string, string> = {}) =>
  `/search?${new URLSearchParams({ service, ...extra })}`;

/** Original single-line drawing for the closing call to action: a path rising towards a sun. */
function PathIllustration({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 120" fill="none" className={className} aria-hidden="true">
      <path
        d="M4 108c34 0 46-22 74-22s34 18 58 18 30-30 54-46 36-14 46-14"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="196" cy="30" r="14" stroke="currentColor" strokeWidth="2" />
      <path d="M196 6v6M220 30h-6M213 13l-4 4M179 13l4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function HomePage() {
  const navigate = useNavigate();
  const [service, setService] = useState<SearchService>('fertility_testing');
  const [clinic, setClinic] = useState('all');
  const [budget, setBudget] = useState('all');
  const [where, setWhere] = useState<Location>('anywhere');
  const [openFaq, setOpenFaq] = useState<Record<number, boolean>>({});

  useEffect(() => {
    document.title = 'JourneyFertility | Your fertility, at every stage of life';
  }, []);

  // A budget or clinic chosen for one service means nothing for another.
  useEffect(() => {
    setBudget('all');
    setClinic('all');
  }, [service]);

  const runCompare = () => {
    const extra: Record<string, string> = {};
    if (clinic !== 'all') extra.clinic = clinic;
    if (budget !== 'all') extra.max_budget = budget;
    if (where !== 'anywhere') extra.location = where;
    navigate(searchUrl(service, extra));
  };

  const h2 = 'font-display text-title text-ink mb-3 text-balance break-words';

  return (
    <>
      {/* Hero */}
      <section className="mb-10 md:mb-24 grid lg:grid-cols-2 gap-8 lg:gap-16 items-center" aria-labelledby="hero-heading">
        <div>
          <Eyebrow>Fertility guidance and clinic comparison, {COVERAGE}</Eyebrow>
          <h1 id="hero-heading" className="font-display text-display-sm lg:text-display text-ink mb-5 text-balance">
            Your fertility, at every stage of life.
          </h1>
          <p className="text-lg md:text-xl text-muted-ink max-w-xl leading-relaxed mb-6">
            Whether you&rsquo;re curious, planning ahead or ready now, see your options, real all-in costs and HFEA
            success rates in one place.
          </p>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <a href="#stage" className={pillPrimary}>
              Find your starting point
            </a>
            <a href="#compare" className="inline-flex items-center min-h-11 font-bold text-ink underline underline-offset-4">
              Compare clinics
            </a>
          </div>

          <ol className="mt-6 flex flex-wrap gap-x-5 gap-y-2" aria-label="How it works">
            {['Find your stage', 'Understand your options', 'Compare clinics and costs'].map((label, i) => (
              <li key={label} className="flex items-center gap-2">
                <span
                  className="w-6 h-6 rounded-full bg-ink text-white text-xs font-bold flex items-center justify-center"
                  aria-hidden="true"
                >
                  {i + 1}
                </span>
                <span className="text-label font-bold text-ink">{label}</span>
              </li>
            ))}
          </ol>

          <ul className="mt-6 grid grid-cols-3 divide-x divide-ink/15 border-y border-ink/15 text-label text-ink">
            <li className="py-3 pr-3">
              <span className="block font-display text-card sm:text-title leading-none mb-1">{REAL_CLINICS.length}</span>
              clinics {COVERAGE}
            </li>
            <li className="py-3 px-3">Prices from published clinic data</li>
            <li className="py-3 pl-3" title="The HFEA register for UK clinics">
              Success rates from official registers
            </li>
          </ul>
        </div>

        {/* A soft stone edge on desktop so the photo and the cream page read as one surface. */}
        <picture className="relative block overflow-hidden rounded-card lg:after:absolute lg:after:inset-y-0 lg:after:left-0 lg:after:w-1/4 lg:after:bg-gradient-to-r lg:after:from-stone/60 lg:after:to-transparent">
          <source type="image/avif" srcSet={HERO.avif} sizes={HERO_SIZES} />
          <source type="image/webp" srcSet={HERO.webp} sizes={HERO_SIZES} />
          <img
            src="/hero/hero-736.jpg"
            srcSet={HERO.jpg}
            sizes={HERO_SIZES}
            width={736}
            height={1308}
            alt="A woman in golden evening light, looking calm and hopeful"
            decoding="async"
            {...{ fetchpriority: 'high' }}
            className="w-full max-h-[40vh] lg:max-h-[620px] object-cover object-[50%_22%]"
          />
        </picture>
      </section>

      {/* Life stage */}
      <section id="stage" className="scroll-mt-6 mb-10 md:mb-24" aria-labelledby="stage-heading">
        <div className="max-w-2xl mb-8">
          <Eyebrow>Your stage</Eyebrow>
          <h2 id="stage-heading" className={h2}>
            Where are you right now?
          </h2>
          <p className="text-muted-ink text-lg">Pick the stage that sounds most like you.</p>
        </div>
        <StageTiles />
        <Link
          to="/self-assessment"
          className="inline-flex items-center gap-1.5 min-h-11 mt-4 font-bold text-peach-deep hover:underline"
        >
          Not sure? Take the 2-minute self-assessment
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </section>

      <div className="mb-10 md:mb-24">
        <TrustStrip />
      </div>

      {/* Compare */}
      <section id="compare" className="scroll-mt-6 mb-10 md:mb-24" aria-labelledby="compare-heading">
        <div className="max-w-2xl mb-6">
          <h2 id="compare-heading" className={h2}>
            Find a clinic that fits your life and budget
          </h2>
          <p className="text-muted-ink text-lg">
            Where a clinic doesn&rsquo;t publish a price, we say so rather than estimate.
          </p>
        </div>

        <div className="rounded-card bg-white p-5 md:p-8">
          <div role="group" aria-label="Choose a service" className="grid grid-cols-2 sm:flex gap-1.5 p-1.5 rounded-full max-sm:rounded-card bg-stone">
            {SEARCH_SERVICES.map((s) => {
              const active = s === service;
              return (
                <button
                  key={s}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setService(s)}
                  className={`sm:flex-1 min-h-11 text-label font-bold px-3 py-2.5 rounded-full transition-colors ${
                    active ? 'bg-ink text-white' : 'text-ink hover:bg-white'
                  }`}
                >
                  {SERVICE_LABELS[s]}
                </button>
              );
            })}
          </div>

          <details className="group my-4 border-b border-ink/10">
            <summary className="flex items-center justify-between gap-4 min-h-11 py-2 cursor-pointer list-none font-bold text-ink [&::-webkit-details-marker]:hidden">
              How it works
              <ChevronDown className="w-5 h-5 text-muted-ink transition-transform group-open:rotate-180 motion-reduce:transition-none" aria-hidden="true" />
            </summary>
            <ServiceExplainer serviceType={TO_LEGACY[service]} className="mb-4" />
          </details>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="search-location" className="block text-label font-bold text-ink mb-1.5">
                Location
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-ink z-10 pointer-events-none" aria-hidden="true" />
                <Select value={where} onValueChange={(v) => setWhere(v as Location)}>
                  <SelectTrigger id="search-location" className="pl-10 min-h-12 bg-white text-base rounded-small">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {LOCATIONS.map((l) => (
                      <SelectItem key={l} value={l}>
                        {LOCATION_LABELS[l]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <label htmlFor="search-clinic" className="block text-label font-bold text-ink mb-1.5">
                Clinic
              </label>
              <div className="relative">
                <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-ink z-10 pointer-events-none" aria-hidden="true" />
                <Select value={clinic} onValueChange={setClinic}>
                  <SelectTrigger id="search-clinic" className="pl-10 min-h-12 bg-white text-base rounded-small">
                    <SelectValue placeholder="All clinics" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All clinics</SelectItem>
                    {[...REAL_CLINICS]
                      .sort((a, b) => a.clinicName.localeCompare(b.clinicName))
                      .map((c) => (
                        <SelectItem key={c.slug} value={c.slug}>
                          {c.clinicName}, {c.city}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <label htmlFor="search-budget" className="block text-label font-bold text-ink mb-1.5">
                Budget
              </label>
              <div className="relative">
                <PoundSterling className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-ink z-10 pointer-events-none" aria-hidden="true" />
                <Select value={budget} onValueChange={setBudget}>
                  <SelectTrigger id="search-budget" className="pl-10 min-h-12 bg-white text-base rounded-small">
                    <SelectValue placeholder="Any budget" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Any budget</SelectItem>
                    {BUDGET_OPTIONS[service].map((b) => (
                      <SelectItem key={b} value={String(b)}>
                        Up to £{b.toLocaleString('en-GB')}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <Button
            className="w-full sm:w-auto mt-6 min-h-12 px-8 rounded-full bg-ink hover:bg-ink/90 text-white font-bold text-base"
            onClick={runCompare}
          >
            {SERVICE_CTAS[service]}
          </Button>
        </div>
      </section>

      {/* Guides */}
      <section className="mb-10 md:mb-24" aria-labelledby="guides-heading">
        <div className="max-w-2xl mb-6">
          <h2 id="guides-heading" className={h2}>
            Understand your options before you decide
          </h2>
          <p className="text-muted-ink text-lg">Plain-language guides to each option and what it costs.</p>
        </div>

        <ul className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
          {GUIDE_TOPICS.map((topic, i) => (
            <li key={topic.label}>
              <Link to={topic.to} className="flex flex-col h-full rounded-card overflow-hidden bg-white group hover:shadow-soft transition-shadow">
                <Motif arrangement={i} className="aspect-[15/8] h-auto" />
                <div className="flex flex-col flex-1 p-4">
                  <h3 className="text-list md:text-card font-bold text-ink leading-snug mb-2">{topic.label}</h3>
                  <span className="mt-auto inline-flex items-center gap-1 text-label font-bold text-peach-deep">
                    Read the guide
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>

        <Link
          to="/resources/which-path"
          className="inline-flex items-center gap-1.5 min-h-11 mt-3 font-bold text-peach-deep hover:underline"
        >
          Not sure which path is right for you?
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </section>

      {/* FAQ */}
      <section className="mb-10 md:mb-24" aria-labelledby="faq-heading">
        <h2 id="faq-heading" className={h2}>
          Questions people ask
        </h2>
        <FaqList faqs={HOME_FAQS} open={openFaq} onToggle={(i) => setOpenFaq((p) => ({ ...p, [i]: !p[i] }))} />
        <Link to="/faqs" className="inline-flex items-center gap-1.5 min-h-11 mt-2 font-bold text-peach-deep hover:underline">
          All questions
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </section>

      {/* Closing call to action */}
      <section className="rounded-card bg-white px-4 py-10 md:p-14 mb-8 text-center" aria-labelledby="closing-heading">
        <PathIllustration className="w-24 md:w-52 mx-auto mb-3 text-peach-deep" />
        <h2 id="closing-heading" className="font-display text-display-sm lg:text-display text-ink mb-6">
          Start where you are
        </h2>
        <div className="flex flex-wrap justify-center gap-2 md:gap-3">
          <a href="#stage" className={pillPrimary}>
            Find your stage
          </a>
          <a href="#compare" className={pillSecondary}>
            Compare clinics
          </a>
        </div>
      </section>

      {/* Why we built this: one line */}
      <p className="text-muted-ink leading-relaxed max-w-2xl">
        I&rsquo;m {SITE.founder}, and I built {SITE.name} as a non-profit because {SITE.founderReason}.{' '}
        <Link to="/about" className="inline-flex items-center min-h-11 font-bold text-peach-deep hover:underline">
          Read our story
        </Link>
      </p>
    </>
  );
}

export function FaqList({
  faqs,
  open,
  onToggle,
}: {
  faqs: typeof FAQS;
  open: Record<number, boolean>;
  onToggle: (index: number) => void;
}) {
  const half = Math.floor(faqs.length / 2);
  const columns = [faqs.slice(0, half), faqs.slice(half)];
  return (
    <div className="grid md:grid-cols-2 gap-x-8">
      {columns.map((col, c) => (
        <div key={c}>
          {col.map((faq, j) => {
            const i = c === 0 ? j : half + j;
            return (
              <div key={faq.question} className="border-b border-ink/15">
                <h3 className="text-base font-bold">
                  <button
                    type="button"
                    onClick={() => onToggle(i)}
                    aria-expanded={!!open[i]}
                    aria-controls={`faq-panel-${i}`}
                    className="w-full min-h-11 py-3 flex items-center justify-between gap-4 text-left text-list rounded-md"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={`w-5 h-5 shrink-0 transition-transform motion-reduce:transition-none ${open[i] ? 'rotate-180' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                </h3>
                {open[i] && (
                  <p id={`faq-panel-${i}`} className="text-muted-ink pb-4">
                    {faq.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
