import { useEffect, useId, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Building2, ChevronDown, ChevronRight, PoundSterling } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { ServiceExplainer } from '../components/ServiceExplainer';
import { TrustStrip } from '../components/TrustStrip';
import { Eyebrow } from '../components/SiteChrome';
import { REAL_CLINICS } from '../data/clinics';
import {
  BUDGET_OPTIONS,
  SEARCH_SERVICES,
  SERVICE_CTAS,
  SERVICE_LABELS,
  TO_LEGACY,
  type SearchService,
} from '../lib/search';
import { FAQS, SITE } from '../lib/site';
import story1 from '../../assets/photos/story-1.jpg';
import story4 from '../../assets/photos/story-4.jpg';
// Neutral covers for the testing and IVF cards: no babies, children or pregnancy.
import testingCover from '../../assets/photos/resource-fertility-testing.jpg';
import ivfCover from '../../assets/photos/resource-ivf.jpg';

/** Stable paths so index.html can preload the hero before any JavaScript runs. */
const HERO = {
  avif: '/hero/hero-400.avif 400w, /hero/hero-736.avif 736w',
  webp: '/hero/hero-400.webp 400w, /hero/hero-736.webp 736w',
  jpg: '/hero/hero-400.jpg 400w, /hero/hero-736.jpg 736w',
};
const HERO_SIZES = '(min-width: 1024px) 40vw, 100vw';

/** Life phases for the "Where are you right now?" picker. Each line leads to one comparison. */
const PHASES: {
  id: string;
  title: string;
  description: string;
  lines: { text: string; service: SearchService }[];
}[] = [
  {
    id: 'planning',
    title: 'Curious or planning ahead',
    description: 'Not trying yet, but you want to know where you stand or keep your options open.',
    lines: [
      { text: "I'm not sure about kids yet, but I want to check where I stand.", service: 'fertility_testing' },
      { text: 'I might freeze my eggs someday.', service: 'fertility_testing' },
      { text: "I'm single and want to keep my options open.", service: 'fertility_testing' },
      { text: 'I want kids, just not right now.', service: 'egg_freezing' },
    ],
  },
  {
    id: 'ready',
    title: 'Ready now',
    description: "You're trying for a baby, or ready to start treatment.",
    lines: [
      { text: "We've been trying for a baby without success.", service: 'ivf' },
      { text: "We're a same-sex couple ready to start our family.", service: 'ivf' },
    ],
  },
  {
    id: 'growing',
    title: 'Growing your family',
    description: 'You have children already, or you are planning for more.',
    lines: [
      { text: "I'd love to have more kids soon.", service: 'ivf' },
      { text: "We have a child, but a second isn't happening.", service: 'ivf' },
      { text: 'I want more kids and to freeze embryos, and keep an eye on my hormones.', service: 'embryo_freezing' },
    ],
  },
];

/** Guide entry points. The images are decorative and make no claim about anyone in them. */
const GUIDE_TOPICS = [
  { label: 'Thinking about freezing your eggs', to: '/guides/egg-freezing', image: story1 },
  { label: 'Understanding your fertility', to: '/guides/fertility-testing', image: testingCover },
  { label: 'Considering IVF', to: '/guides/ivf', image: ivfCover },
  { label: 'Working out what it costs', to: '/guides/costs-and-planning', image: story4 },
] as const;

/** The three most-asked questions; the rest live on /faqs. */
const HOME_FAQS = [0, 3, 6].map((i) => FAQS[i]);

const searchUrl = (service: SearchService, extra: Record<string, string> = {}) =>
  `/search?${new URLSearchParams({ service, ...extra })}`;

function PhaseLines({ phase }: { phase: (typeof PHASES)[number] }) {
  return (
    <ul className="divide-y divide-ink/10">
      {phase.lines.map((line) => (
        <li key={line.text} className="py-3 first:pt-0 last:pb-0">
          <p className="text-ink leading-snug mb-1">&ldquo;{line.text}&rdquo;</p>
          <Link
            to={searchUrl(line.service)}
            className="inline-flex items-center gap-1 min-h-11 text-sm font-semibold text-peach-deep hover:underline"
          >
            {SERVICE_CTAS[line.service]}
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

/**
 * Desktop: a vertical list of phases (circles on a thin line) with the selected phase on the
 * right, using the tabs pattern with arrow-key support. Mobile: an accordion.
 */
function StagePicker() {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const uid = useId();

  const onKeyDown = (e: React.KeyboardEvent, i: number) => {
    const next =
      e.key === 'ArrowDown' ? (i + 1) % PHASES.length : e.key === 'ArrowUp' ? (i - 1 + PHASES.length) % PHASES.length : null;
    if (next === null) return;
    e.preventDefault();
    setActive(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <>
      {/* Desktop */}
      <div className="hidden lg:grid grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-12 items-start">
        <div role="tablist" aria-orientation="vertical" aria-label="Life stages" className="relative">
          <span className="absolute left-[11px] top-6 bottom-6 w-px bg-ink/15" aria-hidden="true" />
          {PHASES.map((p, i) => {
            const selected = i === active;
            return (
              <button
                key={p.id}
                ref={(el) => (tabRefs.current[i] = el)}
                type="button"
                role="tab"
                id={`${uid}-tab-${p.id}`}
                aria-selected={selected}
                aria-controls={`${uid}-panel`}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActive(i)}
                onKeyDown={(e) => onKeyDown(e, i)}
                className="relative w-full flex items-center gap-4 min-h-14 py-3 text-left rounded-md"
              >
                <span
                  className={`relative z-10 shrink-0 w-6 h-6 rounded-full border-2 transition-colors ${
                    selected ? 'bg-peach-deep border-peach-deep' : 'bg-stone border-ink/30'
                  }`}
                  aria-hidden="true"
                />
                <span className={`font-display text-2xl ${selected ? 'text-ink' : 'text-muted-ink'}`}>{p.title}</span>
              </button>
            );
          })}
        </div>
        <div
          role="tabpanel"
          id={`${uid}-panel`}
          aria-labelledby={`${uid}-tab-${PHASES[active].id}`}
          className="glass rounded-2xl p-8"
        >
          <p className="text-lg text-muted-ink leading-relaxed mb-5">{PHASES[active].description}</p>
          <PhaseLines phase={PHASES[active]} />
        </div>
      </div>

      {/* Mobile */}
      <div className="lg:hidden relative">
        <span className="absolute left-[11px] top-6 bottom-6 w-px bg-ink/15" aria-hidden="true" />
        {PHASES.map((p, i) => {
          const expanded = open === i;
          return (
            <div key={p.id} className="relative">
              <button
                type="button"
                aria-expanded={expanded}
                aria-controls={`${uid}-acc-${p.id}`}
                onClick={() => setOpen(expanded ? null : i)}
                className="w-full flex items-center gap-4 min-h-14 py-2 text-left rounded-md"
              >
                <span
                  className={`relative z-10 shrink-0 w-6 h-6 rounded-full border-2 ${
                    expanded ? 'bg-peach-deep border-peach-deep' : 'bg-stone border-ink/30'
                  }`}
                  aria-hidden="true"
                />
                <span className="font-display text-2xl text-ink flex-1">{p.title}</span>
                <ChevronDown
                  className={`w-5 h-5 shrink-0 text-muted-ink transition-transform motion-reduce:transition-none ${expanded ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>
              {expanded && (
                <div id={`${uid}-acc-${p.id}`} className="pl-10 pb-4">
                  <p className="text-muted-ink leading-relaxed mb-3">{p.description}</p>
                  <PhaseLines phase={p} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}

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
  const [openFaq, setOpenFaq] = useState<Record<number, boolean>>({});
  const [topicIndex, setTopicIndex] = useState(0);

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
    navigate(searchUrl(service, extra));
  };

  const h2 = 'font-display text-4xl md:text-5xl text-ink leading-tight mb-3 text-balance';

  return (
    <>
      {/* Hero */}
      <section className="mb-10 md:mb-24 grid lg:grid-cols-2 gap-8 lg:gap-16 items-center" aria-labelledby="hero-heading">
        <div>
          <Eyebrow>Non-profit fertility guidance and clinic comparison for women in the UK</Eyebrow>
          <h1 id="hero-heading" className="font-display text-5xl sm:text-6xl lg:text-7xl text-ink leading-[1.02] mb-5 text-balance">
            Your fertility, at every stage of life.
          </h1>
          <p className="text-lg md:text-xl text-muted-ink max-w-xl leading-relaxed mb-6">
            Whether you&rsquo;re curious, planning ahead or ready now, see your options, real all-in costs and HFEA
            success rates in one place.
          </p>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <a
              href="#stage"
              className="inline-flex items-center justify-center min-h-12 px-7 rounded-full bg-blush hover:bg-peach text-ink font-semibold"
            >
              Find your starting point
            </a>
            <a href="#compare" className="inline-flex items-center min-h-11 font-semibold text-ink underline underline-offset-4">
              Compare clinics
            </a>
          </div>

          <ol className="mt-6 flex flex-wrap gap-x-5 gap-y-2" aria-label="How it works">
            {['Find your stage', 'Understand your options', 'Compare clinics and costs'].map((label, i) => (
              <li key={label} className="flex items-center gap-2">
                <span
                  className="w-6 h-6 rounded-full bg-ink text-white text-xs font-semibold flex items-center justify-center"
                  aria-hidden="true"
                >
                  {i + 1}
                </span>
                <span className="text-sm font-medium text-ink">{label}</span>
              </li>
            ))}
          </ol>

          <ul className="mt-6 grid grid-cols-3 divide-x divide-ink/15 border-y border-ink/15 text-xs sm:text-sm text-ink">
            <li className="py-3 pr-3">
              <span className="block font-display text-2xl sm:text-3xl leading-none mb-1">{REAL_CLINICS.length}</span>
              UK clinics compared
            </li>
            <li className="py-3 px-3">Prices from published clinic data</li>
            <li className="py-3 pl-3">Success rates from the HFEA register</li>
          </ul>
        </div>

        <picture>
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
            className="w-full max-h-[30vh] lg:max-h-[620px] object-cover object-[50%_22%] rounded-2xl"
          />
        </picture>
      </section>

      {/* Life stage */}
      <section id="stage" className="scroll-mt-6 mb-10 md:mb-24" aria-labelledby="stage-heading">
        <div className="max-w-2xl mb-8">
          <Eyebrow>Your stage</Eyebrow>
          <h2 id="stage-heading" className={h2}>
            Where are you right <em>now</em>?
          </h2>
          <p className="text-muted-ink text-lg leading-relaxed">Pick the stage that sounds most like you.</p>
        </div>
        <StagePicker />
        <Link
          to="/self-assessment"
          className="inline-flex items-center gap-1.5 min-h-11 mt-4 font-semibold text-peach-deep hover:underline"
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
            Find a clinic that fits your life and <em>budget</em>
          </h2>
          <p className="text-muted-ink text-lg leading-relaxed">
            Where a clinic doesn&rsquo;t publish a price, we say so rather than estimate.
          </p>
        </div>

        <div className="glass rounded-2xl p-5 md:p-8">
          <div role="group" aria-label="Choose a service" className="grid grid-cols-2 sm:flex gap-1.5 p-1.5 rounded-2xl bg-white/50">
            {SEARCH_SERVICES.map((s) => {
              const active = s === service;
              return (
                <button
                  key={s}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setService(s)}
                  className={`sm:flex-1 min-h-11 text-sm font-semibold px-3 py-2.5 rounded-full transition-colors ${
                    active ? 'bg-ink text-white' : 'text-ink hover:bg-white/70'
                  }`}
                >
                  {SERVICE_LABELS[s]}
                </button>
              );
            })}
          </div>

          <details className="group my-4 border-b border-ink/10">
            <summary className="flex items-center justify-between gap-4 min-h-11 py-2 cursor-pointer list-none font-semibold text-ink [&::-webkit-details-marker]:hidden">
              How it works
              <ChevronDown className="w-5 h-5 text-muted-ink transition-transform group-open:rotate-180 motion-reduce:transition-none" aria-hidden="true" />
            </summary>
            <ServiceExplainer serviceType={TO_LEGACY[service]} className="mb-4" />
          </details>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="search-clinic" className="block text-xs font-semibold uppercase tracking-wide text-muted-ink mb-1.5">
                Clinic
              </label>
              <div className="relative">
                <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-ink z-10 pointer-events-none" aria-hidden="true" />
                <Select value={clinic} onValueChange={setClinic}>
                  <SelectTrigger id="search-clinic" className="pl-10 min-h-12 bg-white text-base">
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
              <label htmlFor="search-budget" className="block text-xs font-semibold uppercase tracking-wide text-muted-ink mb-1.5">
                Budget
              </label>
              <div className="relative">
                <PoundSterling className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-ink z-10 pointer-events-none" aria-hidden="true" />
                <Select value={budget} onValueChange={setBudget}>
                  <SelectTrigger id="search-budget" className="pl-10 min-h-12 bg-white text-base">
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
            className="w-full sm:w-auto mt-6 min-h-12 px-8 bg-blush hover:bg-peach text-ink font-semibold text-base"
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
            Understand your options <em>before</em> you decide
          </h2>
          <p className="text-muted-ink text-lg leading-relaxed">Plain-language guides to each option and what it costs.</p>
        </div>

        {/* Four cards side by side from md up; on mobile the dots page through them. */}
        <div className="relative overflow-hidden">
          <ul
            className="flex gap-4 transition-transform duration-500 ease-out motion-reduce:transition-none"
            style={{ transform: `translateX(calc(-${topicIndex} * (100% + 1rem)))` }}
          >
            {GUIDE_TOPICS.map((topic) => (
              <li key={topic.label} className="relative flex-shrink-0 w-full md:w-[calc(25%-12px)]">
                <Link
                  to={topic.to}
                  className="relative block rounded-2xl overflow-hidden h-[220px] md:h-[380px] group text-left"
                >
                  <img
                    src={topic.image}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    decoding="async"
                    width={600}
                    height={760}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4">
                    <h3 className="text-white text-xl leading-snug mb-2">{topic.label}</h3>
                    <span className="inline-flex items-center gap-1.5 text-white text-sm font-semibold">
                      Read the guide
                      <ChevronRight className="w-4 h-4" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex md:hidden justify-center mt-2" role="group" aria-label="Choose a guide">
          {GUIDE_TOPICS.map((topic, idx) => (
            <button
              key={topic.label}
              type="button"
              onClick={() => setTopicIndex(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              aria-current={topicIndex === idx ? 'true' : undefined}
              className="w-11 h-11 flex items-center justify-center rounded-full"
            >
              <span className={`block w-2 h-2 rounded-full ${topicIndex === idx ? 'bg-ink' : 'bg-muted-ink/40'}`} />
            </button>
          ))}
        </div>

        <Link
          to="/resources/which-path"
          className="inline-flex items-center gap-1.5 min-h-11 mt-2 font-semibold text-peach-deep hover:underline"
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
        <Link to="/faqs" className="inline-flex items-center gap-1.5 min-h-11 mt-2 font-semibold text-peach-deep hover:underline">
          All questions
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </section>

      {/* Closing call to action */}
      <section className="glass rounded-2xl px-4 py-8 md:p-14 mb-8 text-center" aria-labelledby="closing-heading">
        <PathIllustration className="w-24 md:w-52 mx-auto mb-3 text-peach-deep" />
        <h2 id="closing-heading" className="font-display text-4xl md:text-6xl text-ink leading-tight mb-5">
          Start where you are
        </h2>
        <div className="flex flex-wrap justify-center gap-2 md:gap-3">
          <a
            href="#stage"
            className="inline-flex items-center justify-center min-h-12 px-4 md:px-7 rounded-full bg-blush hover:bg-peach text-ink text-sm md:text-base font-semibold"
          >
            Find your stage
          </a>
          <a
            href="#compare"
            className="inline-flex items-center justify-center min-h-12 px-4 md:px-7 rounded-full border border-ink/30 text-ink text-sm md:text-base font-semibold hover:bg-white/70"
          >
            Compare clinics
          </a>
        </div>
      </section>

      {/* Why we built this: one line */}
      <p className="text-muted-ink leading-relaxed max-w-2xl">
        I&rsquo;m {SITE.founder}, and I built {SITE.name} as a non-profit because {SITE.founderReason}.{' '}
        <Link to="/about" className="inline-flex items-center min-h-11 font-semibold text-peach-deep hover:underline">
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
                <h3 className="text-base font-normal">
                  <button
                    type="button"
                    onClick={() => onToggle(i)}
                    aria-expanded={!!open[i]}
                    aria-controls={`faq-panel-${i}`}
                    className="w-full min-h-11 py-3 flex items-center justify-between gap-4 text-left rounded-md"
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
