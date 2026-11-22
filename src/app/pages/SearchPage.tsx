import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router';
import { ChevronRight, ExternalLink, Info, RotateCcw } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '../components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Skeleton } from '../components/ui/skeleton';
import { CostBar, ExplainerCard, Motif, StageTiles, pillPrimary, type CostPart } from '../components/ds';
import { SuccessByAge } from '../components/SuccessByAge';
import { NhsGuideForService } from '../components/NhsGuide';
import { HowTrackingWorks } from '../components/HowTrackingWorks';
import { AtHomeTestKitsComparison } from '../components/AtHomeTestKitsComparison';
import { REAL_CLINICS, HFEA } from '../data/clinics';
import { NATIONAL_SUCCESS, type AbroadCountry } from '../../config/countries';
import { STAGES, isStageId, stageForService, type StageId } from '../../content/stages';
import { EXPLAINERS } from '../../content/explainers';
import {
  ABROAD_COUNTRIES,
  BUDGET_OPTIONS,
  LOCATIONS,
  LOCATION_LABELS,
  REGIONS,
  REGION_LABELS,
  SEARCH_SERVICES,
  SEARCH_SORTS,
  SERVICE_LABELS,
  SERVICE_NAMES,
  SORT_LABELS,
  type SearchResponse,
  type SearchResult,
  type SearchService,
  type SearchSort,
  type Location,
} from '../lib/search';

const gbp = (n: number) => `£${n.toLocaleString('en-GB')}`;
const CLINIC_OPTIONS = [...REAL_CLINICS].sort((a, b) => a.clinicName.localeCompare(b.clinicName));

type State =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; data: SearchResponse };

/** Reads and validates the filters from the URL; anything unknown falls back to a default. */
function useFilters() {
  const [params, setParams] = useSearchParams();
  const rawService = params.get('service') ?? '';
  const hasService = (SEARCH_SERVICES as readonly string[]).includes(rawService);
  const service: SearchService = hasService ? (rawService as SearchService) : 'egg_freezing';
  const rawStage = params.get('stage');
  // The stage tile to show as selected: from the URL, else from the service, else none.
  const stage: StageId | null = isStageId(rawStage) ? rawStage : hasService ? stageForService(service) : null;
  const rawLocation = params.get('location') ?? 'anywhere';
  const location: Location = (LOCATIONS as readonly string[]).includes(rawLocation) ? (rawLocation as Location) : 'anywhere';
  const rawCountry = params.get('country');
  const country =
    location === 'abroad' && (ABROAD_COUNTRIES as readonly string[]).includes(rawCountry ?? '')
      ? (rawCountry as AbroadCountry)
      : null;
  const region =
    location !== 'abroad' && REGIONS.some((r) => r.slug === params.get('region')) ? params.get('region') : null;
  const clinic = REAL_CLINICS.some((c) => c.slug === params.get('clinic')) ? params.get('clinic') : null;
  const budget = Number(params.get('max_budget'));
  const maxBudget = Number.isInteger(budget) && budget > 0 ? budget : null;
  const rawSort = params.get('sort') ?? 'price_asc';
  const sort: SearchSort = (SEARCH_SORTS as readonly string[]).includes(rawSort)
    ? (rawSort as SearchSort)
    : 'price_asc';

  const update = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) {
      if (v === null || v === '') next.delete(k);
      else next.set(k, v);
    }
    setParams(next, { replace: false });
  };

  return { service, stage, location, country, region, clinic, maxBudget, sort, update };
}

export function SearchPage() {
  const { service, stage, location: where, country, region, clinic, maxBudget, sort, update } = useFilters();
  const routerLocation = useLocation();
  const userAge = (routerLocation.state as { age?: number } | null)?.age ?? null;
  const [state, setState] = useState<State>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const notSure = stage === 'not-sure';

  const query = new URLSearchParams({ service });
  if (clinic) query.set('clinic', clinic);
  if (region) query.set('region', region);
  if (maxBudget) query.set('max_budget', String(maxBudget));
  if (where !== 'anywhere') query.set('location', where);
  if (country) query.set('country', country);
  query.set('sort', sort);
  const queryString = query.toString();

  useEffect(() => {
    if (notSure) return;
    const controller = new AbortController();
    setState({ status: 'loading' });
    fetch(`/api/search?${queryString}`, { signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) throw new Error(String(res.status));
        setState({ status: 'ready', data: (await res.json()) as SearchResponse });
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          console.error(err);
          setState({ status: 'error' });
        }
      });
    return () => controller.abort();
  }, [queryString, attempt, notSure]);

  useEffect(() => {
    document.title = notSure
      ? 'Where are you right now? | JourneyFertility'
      : `Compare ${SERVICE_NAMES[service]} clinics | JourneyFertility`;
  }, [service, notSure]);

  const retry = useCallback(() => setAttempt((a) => a + 1), []);
  const stageInfo = STAGES.find((s) => s.id === stage) ?? null;
  const count = state.status === 'ready' ? state.data.count : null;

  // "Egg freezing · near London · up to £6,000"
  const summary = [
    SERVICE_LABELS[service],
    region
      ? `near ${REGION_LABELS[region as keyof typeof REGION_LABELS]}`
      : country
        ? `in ${country}`
        : where === 'uk'
          ? 'in the UK'
          : where === 'abroad'
            ? 'abroad'
            : null,
    maxBudget ? `up to ${gbp(maxBudget)}` : null,
  ]
    .filter(Boolean)
    .join(' · ');

  const showResults = () => document.getElementById('results')?.scrollIntoView({ behavior: 'smooth' });

  return (
    <div className="space-y-8">
      <div className="max-w-3xl">
        <h1 className="font-display text-display-sm lg:text-display text-ink mb-3 text-balance">Where are you right now?</h1>
        <p className="text-muted-ink text-lg">Pick what fits. We&rsquo;ll only show what matters for you.</p>
      </div>

      <StageTiles selected={stage} />

      {stageInfo && stageInfo.examples.length > 0 && (
        <div>
          <h2 className="text-label font-bold text-muted-ink mb-2">What people at this stage say</h2>
          <ul className="flex flex-wrap gap-2">
            {stageInfo.examples.map((ex) => (
              <li key={ex.text}>
                <Link
                  to={`/search?${new URLSearchParams({ stage: stageInfo.id, service: ex.service })}`}
                  className="inline-flex items-center min-h-11 px-4 rounded-full bg-white text-label text-ink border border-ink/10 hover:border-ink/30"
                >
                  &ldquo;{ex.text}&rdquo;
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      {notSure ? (
        <NotSurePanel />
      ) : (
        <>
          {/* Contextual search bar: what is selected, then the live count */}
          <div className="rounded-card bg-white p-3 pl-5 shadow-soft flex flex-col sm:flex-row sm:items-center gap-3">
            <p className="flex-1 text-list font-bold text-ink">{summary}</p>
            {userAge && (
              <span className="self-start sm:self-auto inline-flex items-center min-h-8 px-3 rounded-full bg-stone text-label font-bold text-ink">
                Age {userAge}
              </span>
            )}
            <button type="button" onClick={showResults} className={pillPrimary} aria-live="polite">
              {count === null ? 'Show clinics' : `Show ${count} ${count === 1 ? 'clinic' : 'clinics'}`}
            </button>
          </div>

          {/* Filters */}
          <div className="space-y-4">
            <div role="group" aria-label="Choose a service" className="flex flex-wrap gap-2">
              {SEARCH_SERVICES.map((s) => {
                const active = s === service;
                return (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={active}
                    onClick={() => update({ service: s, stage: stageForService(s), clinic: null, max_budget: null })}
                    className={`inline-flex items-center min-h-11 px-4 rounded-full text-label font-bold transition-colors ${
                      active ? 'bg-ink text-white' : 'bg-white text-ink border border-ink/10 hover:border-ink/30'
                    }`}
                  >
                    {SERVICE_LABELS[s]}
                  </button>
                );
              })}
            </div>

            <div className="rounded-card bg-white p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <FilterSelect
                id="f-location"
                label="Location"
                value={where}
                onChange={(v) => update({ location: v === 'anywhere' ? null : v, country: null, region: v === 'abroad' ? null : region })}
                options={LOCATIONS.map((l) => ({ value: l, label: LOCATION_LABELS[l] }))}
              />
              {where === 'abroad' ? (
                <FilterSelect
                  id="f-country"
                  label="Country"
                  value={country ?? 'all'}
                  onChange={(v) => update({ country: v === 'all' ? null : v })}
                  options={[{ value: 'all', label: 'Any country' }, ...ABROAD_COUNTRIES.map((c) => ({ value: c, label: c }))]}
                />
              ) : (
                <FilterSelect
                  id="f-region"
                  label="UK region"
                  value={region ?? 'all'}
                  onChange={(v) => update({ region: v === 'all' ? null : v })}
                  options={[{ value: 'all', label: 'Any region' }, ...REGIONS.map((r) => ({ value: r.slug, label: r.label }))]}
                />
              )}
              <FilterSelect
                id="f-clinic"
                label="Clinic"
                value={clinic ?? 'all'}
                onChange={(v) => update({ clinic: v === 'all' ? null : v })}
                options={[{ value: 'all', label: 'All clinics' }, ...CLINIC_OPTIONS.map((c) => ({ value: c.slug, label: c.clinicName }))]}
              />
              <FilterSelect
                id="f-budget"
                label="Budget"
                value={maxBudget ? String(maxBudget) : 'all'}
                onChange={(v) => update({ max_budget: v === 'all' ? null : v })}
                options={[
                  { value: 'all', label: 'Any budget' },
                  ...BUDGET_OPTIONS[service].map((b) => ({ value: String(b), label: `Up to ${gbp(b)}` })),
                  ...(maxBudget && !BUDGET_OPTIONS[service].includes(maxBudget)
                    ? [{ value: String(maxBudget), label: `Up to ${gbp(maxBudget)}` }]
                    : []),
                ]}
              />
              <FilterSelect
                id="f-sort"
                label="Sort by"
                value={sort}
                onChange={(v) => update({ sort: v })}
                options={SEARCH_SORTS.map((s) => ({ value: s, label: SORT_LABELS[s] }))}
              />
            </div>
          </div>

          {/* Explainer card, then clinic cards */}
          <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-6 items-start">
            <div className="space-y-4 lg:sticky lg:top-6">
              <ExplainerCard {...EXPLAINERS[service]} />
              <p className="text-label text-muted-ink">
                Prices are in GBP, from each clinic&rsquo;s own published list on the date shown. Where a clinic doesn&rsquo;t
                publish a price, we say so rather than estimate. Medication is only in the all-in price where the clinic
                publishes a figure.
              </p>
            </div>

            <section id="results" className="scroll-mt-6" aria-labelledby="results-heading" aria-busy={state.status === 'loading'}>
              <h2 id="results-heading" className="visually-hidden">
                Results
              </h2>
              {state.status === 'loading' && <ResultsSkeleton />}
              {state.status === 'error' && (
                <div role="alert" className="rounded-card bg-white p-8 text-center">
                  <h3 className="text-card font-bold text-ink mb-2">We couldn&rsquo;t load the clinics</h3>
                  <p className="text-muted-ink max-w-md mx-auto mb-5">
                    Something went wrong on our side or with your connection. Your filters are still set, so you can try
                    again.
                  </p>
                  <Button onClick={retry} className="rounded-full bg-ink hover:bg-ink/90 text-white font-bold h-12 px-6">
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Try again
                  </Button>
                </div>
              )}
              {state.status === 'ready' && state.data.count === 0 && (
                <div className="rounded-card bg-white overflow-hidden text-center">
                  <Motif arrangement={2} className="h-32" />
                  <div className="p-8">
                    <h3 className="text-card font-bold text-ink mb-2">
                      {where === 'abroad'
                        ? "We haven't added clinics abroad for this yet."
                        : 'No clinics match. Try a higher budget or any region.'}
                    </h3>
                    <Link
                      to={`/search?service=${service}`}
                      className="inline-flex items-center min-h-11 font-bold text-peach-deep underline underline-offset-2"
                    >
                      Reset filters
                    </Link>
                  </div>
                </div>
              )}
              {state.status === 'ready' && state.data.count > 0 && (
                <>
                  {maxBudget && state.data.results.some((r) => r.published_price_gbp === null) && (
                    <p className="text-label text-muted-ink mb-4">
                      Clinics that don&rsquo;t publish a price are included, because we can&rsquo;t rule them out on budget.
                    </p>
                  )}
                  <ul className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                    {state.data.results.map((r) => (
                      <li key={r.slug}>
                        <ResultCard result={r} service={service} />
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </section>
          </div>

          {/* Supporting tools for this service */}
          <div className="space-y-8 pt-4 border-t border-ink/10">
            <NhsGuideForService service={service} />
            {service === 'fertility_testing' ? (
              <>
                <HowTrackingWorks />
                <AtHomeTestKitsComparison />
              </>
            ) : (
              <SuccessByAge userAge={userAge} />
            )}
          </div>
        </>
      )}
    </div>
  );
}

/** "Not sure yet": no comparison, just the two ways to work it out. */
function NotSurePanel() {
  return (
    <div className="grid md:grid-cols-2 gap-4">
      {[
        {
          to: '/self-assessment',
          title: 'Take the 2-minute self-assessment',
          text: 'A few questions about where you are, and we point you to the comparison that fits.',
          arrangement: 1,
        },
        {
          to: '/resources/which-path',
          title: 'Which path is right for you?',
          text: 'Testing, egg freezing, embryo freezing and IVF side by side, in plain language.',
          arrangement: 3,
        },
      ].map((o) => (
        <Link key={o.to} to={o.to} className="block rounded-card bg-white overflow-hidden hover:shadow-soft transition-shadow">
          <Motif arrangement={o.arrangement} className="h-28" />
          <div className="p-5">
            <h2 className="text-card font-bold text-ink mb-1 inline-flex items-center gap-1">
              {o.title}
              <ChevronRight className="w-5 h-5" aria-hidden="true" />
            </h2>
            <p className="text-body text-muted-ink">{o.text}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}

function FilterSelect({
  id,
  label,
  value,
  onChange,
  options,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-label font-bold text-ink mb-1.5">
        {label}
      </label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger id={id} className="min-h-12 bg-white text-base rounded-small">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

function ResultsSkeleton() {
  return (
    <ul className="grid grid-cols-1 xl:grid-cols-2 gap-4" aria-label="Loading clinics">
      {Array.from({ length: 6 }, (_, i) => (
        <li key={i} className="rounded-card bg-white p-5 space-y-3">
          <Skeleton className="h-5 w-3/4 bg-ink/10" />
          <Skeleton className="h-4 w-1/3 bg-ink/10" />
          <Skeleton className="h-8 w-1/2 bg-ink/10" />
          <Skeleton className="h-4 w-2/3 bg-ink/10" />
          <Skeleton className="h-4 w-1/2 bg-ink/10" />
        </li>
      ))}
    </ul>
  );
}

function AllInBreakdown({ r }: { r: SearchResult }) {
  return (
    <div className="space-y-2 text-sm text-muted-ink">
      <p className="font-bold text-ink">What&rsquo;s in the all-in price</p>
      <ul className="space-y-1">
        <li>Published price: {gbp(r.published_price_gbp!)}</li>
        <li>
          Medication:{' '}
          {r.medication_estimate_gbp !== null ? gbp(r.medication_estimate_gbp) : 'not published by the clinic, so not included'}
        </li>
        {r.first_year_storage_included ? (
          <li>One year of storage: already in the published price</li>
        ) : r.annual_storage_gbp !== null ? (
          <li>One year of storage: {gbp(r.annual_storage_gbp)}</li>
        ) : null}
        {r.country !== 'United Kingdom' && (
          <li>
            Travel and accommodation:{' '}
            {r.travel_included
              ? 'already in the published price'
              : r.travel_estimate_gbp !== null
                ? gbp(r.travel_estimate_gbp)
                : 'not published, so not included'}
          </li>
        )}
        {r.egg_shipping_gbp !== null && <li>Shipping eggs home: {gbp(r.egg_shipping_gbp)}</li>}
      </ul>
      {r.price_includes && <p>The price includes: {r.price_includes}.</p>}
      {r.price_excludes && <p>Not included: {r.price_excludes}.</p>}
      {r.converted_from && (
        <p>
          Converted from {r.converted_from.currency === 'EUR' ? '€' : 'CZK '}
          {r.converted_from.amount.toLocaleString('en-GB')} on {r.converted_from.on}.
        </p>
      )}
      <p>It is an estimate from published figures, not a quote. Ask the clinic for a personal quote.</p>
    </div>
  );
}

/** Success data and its source. UK: HFEA. Abroad: the national average first, then any clinic-reported figure. */
function SuccessLine({ r }: { r: SearchResult }) {
  if (r.country === 'United Kingdom') {
    return (
      <p className="text-label text-muted-ink">
        {r.success_rate ? (
          <>
            <span className="font-bold text-ink">{r.success_rate.rate_percent}%</span> ({r.success_rate.age_band},{' '}
            {r.success_rate.period}),{' '}
          </>
        ) : null}
        <a href={HFEA} target="_blank" rel="noopener noreferrer" className="hit-area font-bold text-peach-deep underline underline-offset-2">
          HFEA
        </a>
        {!r.success_rate && <> register: check this clinic&rsquo;s results</>}
      </p>
    );
  }
  const national = NATIONAL_SUCCESS[r.country as AbroadCountry];
  return (
    <div className="text-label text-muted-ink space-y-1">
      {national.url && national.byAge.length > 0 && national.year ? (
        <p>
          {national.byAge.map((a) => `${a.ratePercent}% (${a.ageBand})`).join(', ')},{' '}
          <a href={national.url} target="_blank" rel="noopener noreferrer" className="hit-area font-bold text-peach-deep underline underline-offset-2">
            {national.label}, {national.year}
          </a>
        </p>
      ) : (
        <p>No official success figure to show for {r.country} yet.</p>
      )}
      {r.clinic_reported_success && (
        <p>
          {r.clinic_reported_success.rate_percent}% ({r.clinic_reported_success.age_band}, {r.clinic_reported_success.year}):{' '}
          <a
            href={r.clinic_reported_success.url}
            target="_blank"
            rel="noopener noreferrer"
            className="hit-area font-bold text-peach-deep underline underline-offset-2"
          >
            Clinic-reported, not independently verified
          </a>
        </p>
      )}
    </div>
  );
}

/** Clinic card (design system 0b, component 9). */
function ResultCard({ result: r, service }: { result: SearchResult; service: SearchService }) {
  const abroad = r.country !== 'United Kingdom';
  const price = r.all_in_estimate_gbp ?? r.published_price_gbp;
  const parts: { part: CostPart; gbp: number }[] =
    r.published_price_gbp === null
      ? []
      : [
          { part: 'treatment', gbp: r.published_price_gbp },
          { part: 'meds', gbp: r.medication_estimate_gbp ?? 0 },
          { part: 'storage', gbp: r.first_year_storage_included ? 0 : r.annual_storage_gbp ?? 0 },
          { part: 'travel', gbp: (r.travel_included ? 0 : r.travel_estimate_gbp ?? 0) + (r.egg_shipping_gbp ?? 0) },
        ];

  return (
    <article className="rounded-card bg-white p-5 h-full flex flex-col gap-4">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-label text-muted-ink">
            Clinic · {r.city}
            {abroad && `, ${r.country}`}
          </p>
          <h3 className="text-card font-bold text-ink leading-snug">{r.name}</h3>
          {r.price_checked_label && r.published_price_gbp !== null && (
            <p className="text-label text-muted-ink">Price checked {r.price_checked_label}</p>
          )}
        </div>
        <div className="text-right shrink-0">
          {price !== null ? (
            <>
              <div className="flex items-center justify-end">
                <span className="text-card font-bold text-ink">{gbp(price)}</span>
                <Popover>
                  <PopoverTrigger
                    aria-label={`What's included in the price for ${r.name}`}
                    className="inline-flex items-center justify-center w-11 h-11 -my-3 -mr-3 rounded-full text-peach-deep"
                  >
                    <Info className="w-4 h-4" />
                  </PopoverTrigger>
                  <PopoverContent className="w-80">
                    <AllInBreakdown r={r} />
                  </PopoverContent>
                </Popover>
              </div>
              <p className="text-label text-muted-ink">
                {r.all_in_estimate_gbp !== null ? 'all-in' : 'from'}, {service === 'fertility_testing' ? 'one check' : 'one cycle'}
              </p>
            </>
          ) : (
            <p className="text-list font-bold text-ink">Price not published</p>
          )}
        </div>
      </div>

      {abroad && (
        <span className="self-start inline-flex items-center rounded-full bg-sky px-2.5 py-0.5 text-label font-bold text-ink">
          {r.travel_included ? 'Travel included' : 'Travel not included'}
        </span>
      )}

      <CostBar parts={parts} />

      <SuccessLine r={r} />

      {r.price_source_url && (
        <a
          href={r.price_source_url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-auto inline-flex items-center gap-1.5 min-h-11 text-label font-bold text-peach-deep hover:underline"
        >
          See the clinic&rsquo;s price list
          <ExternalLink className="w-4 h-4" aria-hidden="true" />
          <span className="visually-hidden">(opens in a new tab)</span>
        </a>
      )}
    </article>
  );
}
