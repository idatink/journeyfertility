import { branchFor, clinicMatches } from '../search';
import { useEffect, useMemo, useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { SERVICES, SERVICE_ORDER, TREATMENTS } from '../content';
import { EU_CLINICS, estimate } from '../data/estimate';
import { gbp, getServiceData, BUDGETS, fitsBudget, fullEstimate, hfeaNear, shortName, type PricedClinic, type ServiceType } from '../data/clinics';
import { Out, AgeInsights, ClinicRow, GuideRows, NhsSplit, funding, useToggle } from '../parts';
import { useRouter } from '../router';
import { Btn, Art, Carousel, Head, More, PageTop, Pills, Section, Split, StepCard } from '../ui';

export function SearchBar({ value, onChange, placeholder, label, filters }: { value: string; onChange: (v: string) => void; placeholder: string; label: string; filters?: { open: boolean; toggle: () => void; active: number } }) {
  return (
    <div className="jf-searchbar" role="search">
      <Search size={20} strokeWidth={2.2} aria-hidden="true" />
      <input className="app-input" type="search" aria-label={label} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} />
      {filters && (
        <button type="button" aria-label={`Filters${filters.active ? `, ${filters.active} on` : ''}`} aria-expanded={filters.open} onClick={filters.toggle}>
          <SlidersHorizontal size={18} strokeWidth={2} aria-hidden="true" />
          {filters.active > 0 && <i className="dot">{filters.active}</i>}
        </button>
      )}
    </div>
  );
}

export function ServicePills({ value }: { value: ServiceType | 'iui' }) {
  const { go } = useRouter();
  return <Pills label="Treatment" value={value} onChange={(v) => go(v === 'iui' ? '/iui' : SERVICES[v].path)} options={[...SERVICE_ORDER.map((id) => ({ id: id as ServiceType | 'iui', label: SERVICES[id].name })), { id: 'iui' as const, label: 'IUI' }]} />;
}

/** Clinics for one service, with search, filters and the unpriced ones tucked away. */
export function ClinicResults({ service, feature = true }: { service: ServiceType; feature?: boolean }) {
  const { place } = useRouter();
  const all = useMemo(() => getServiceData(service), [service]);
  const startText = () => {
    const typed = place.query.get('q');
    if (typed) return typed;
    const c = all.find((x) => x.slug === place.query.get('clinic'));
    return c ? shortName(c) : '';
  };
  const [text, setText] = useState(startText);
  const [budget, setBudget] = useState(place.query.get('budget') ?? 'all');
  const [route, setRoute] = useState<'all' | 'nhs' | 'private'>('all');
  const [sort, setSort] = useState<'low' | 'high' | 'name'>('low');
  const [open, toggle] = useToggle(false);

  useEffect(() => {
    setText(startText());
    setBudget(place.query.get('budget') ?? 'all');
    setRoute('all');
    setSort('low');
  }, [service, place.query]);

  const q = text.trim();
  const max = budget === 'all' ? null : +budget;
  const match = (c: PricedClinic) =>
    (!q || clinicMatches(c, funding(c), q)) &&
    (route === 'all' || c.fundingRoutes.includes(route)) &&
    // A clinic that publishes no price can't be ruled out by budget, so it stays in its own list.
    (!max || c.fromTotal === null || fitsBudget(c, service, max));
  const found = all.filter(match);
  const priced = found.filter((c) => c.fromTotal !== null).sort((a, b) => (sort === 'name' ? a.clinicName.localeCompare(b.clinicName) : sort === 'low' ? a.fromTotal! - b.fromTotal! : b.fromTotal! - a.fromTotal!));
  const unpriced = found.filter((c) => c.fromTotal === null).sort((a, b) => a.clinicName.localeCompare(b.clinicName));
  const active = (budget !== 'all' ? 1 : 0) + (route !== 'all' ? 1 : 0) + (sort !== 'low' ? 1 : 0);
  // Only ever highlights a clinic that is in the list beside it.
  const lowest = [...priced].sort((a, b) => a.fromTotal! - b.fromTotal!)[0];
  // The next budget up that would add a clinic, so a tight limit never ends the search.
  const ready = max ? all.filter((c) => c.fromTotal !== null && (!q || clinicMatches(c, funding(c), q)) && (route === 'all' || c.fundingRoutes.includes(route))) : [];
  const nextUp = max ? BUDGETS[service].filter((b) => b > max).map((b) => ({ max: b, more: ready.filter((c) => fitsBudget(c, service, b)).length - priced.length })).find((x) => x.more > 0) : undefined;
  const est = lowest && fullEstimate(lowest, service);
  const narrowed = found.length < all.length;
  const publishing = all.filter((c) => c.fromTotal !== null).length;

  return (
    <div className="finder">
      <SearchBar value={text} onChange={setText} label="Search clinics by name, city or NHS" placeholder="Clinic, city or NHS" filters={{ open, toggle, active }} />
      {open && (
        <div className="filters">
          <label className="action">{service === 'fertility' ? 'Budget' : 'Budget, everything included'}
            <select value={budget} onChange={(e) => setBudget(e.target.value)}>
              <option value="all">Any budget</option>
              {BUDGETS[service].map((b) => <option key={b} value={b}>Up to {gbp(b)}</option>)}
            </select>
          </label>
          <label className="action">Funding
            <select value={route} onChange={(e) => setRoute(e.target.value as typeof route)}>
              <option value="all">NHS or private</option><option value="nhs">NHS route</option><option value="private">Private</option>
            </select>
          </label>
          <label className="action">Sort
            <select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)}>
              <option value="low">Lowest price first</option><option value="high">Highest price first</option><option value="name">Clinic name</option>
            </select>
          </label>
        </div>
      )}
      {service !== 'fertility' && <ServicePills value={service} />}
      <p className="sr" role="status">{found.length} clinics found, {priced.length} with a published price</p>
      <div className={`results${feature && lowest ? ' results--feature' : ''}`}>
        {feature && lowest && (
          <div className="jf-feature">
            <Art name={({ fertility: 'cycle', 'egg-freezing': 'row', ivf: 'pair', embryo: 'cells' } as const)[service]} />
            <div className="jf-feature__body"><div>
              <p className="app-meta">{narrowed ? 'Lowest of these' : 'Lowest published price'}</p>
              <p className="app-card-title">{shortName(lowest)}, from {gbp(lowest.fromTotal!)}</p>
              <p className="app-fact jf-quiet feature__note">{est && <>{est.own ? 'Clinic’s average total' : 'Likely total'} {gbp(est.low)} to {gbp(est.high)}. </>}{publishing} of {all.length} clinics publish a price.</p>
            </div></div>
          </div>
        )}
        <div className="rows">
          {priced.map((c) => <ClinicRow key={c.slug} clinic={c} service={service} branch={branchFor(c, q)} />)}
          {max && service !== 'fertility' && (
            <p className="body jf-quiet">
              {priced.length > 0 && `These could come in under ${gbp(max)}. Check the top of each range too. `}
              {nextUp && <button type="button" className="jf-link action plain-btn more-up" onClick={() => setBudget(String(nextUp.max))}>{`See ${nextUp.more} more up to ${gbp(nextUp.max)}`}</button>}
            </p>
          )}
          {priced.length === 0 && unpriced.length > 0 && <p className="empty body">{max ? 'No published price fits that budget. These clinics quote on request.' : 'No published prices here. These clinics quote on request.'}</p>}
          {found.length === 0 && <div className="empty"><p className="card-title ink">We don’t list a match yet.</p><p className="body">The regulator’s search shows every licensed clinic near a town.</p><div className="jf-actions">{q && <Out href={hfeaNear(q)}>{`Search near ${q}`}</Out>}<button type="button" className="jf-link action plain-btn" onClick={() => { setText(''); setBudget('all'); setRoute('all'); }}>Show all clinics</button></div></div>}
          {unpriced.length > 0 && (
            <details className="unpriced" open={priced.length === 0 || undefined}>
              <summary className="action">{unpriced.length} more {unpriced.length === 1 ? 'clinic doesn’t' : 'clinics don’t'} publish a price</summary>
              <div className="rows">{unpriced.map((c) => <ClinicRow key={c.slug} clinic={c} service={service} branch={branchFor(c, q)} />)}</div>
            </details>
          )}
        </div>
      </div>
    </div>
  );
}

function Estimator() {
  const [cycles, setCycles] = useState('1');
  const [years, setYears] = useState('3');
  const [ship, setShip] = useState('yes');
  const uk = estimate('uk', +cycles, +years, false);
  const eu = estimate('eu', +cycles, +years, ship === 'yes');
  const range = (r: { low: number; high: number }) => `${gbp(r.low)} to ${gbp(r.high)}`;
  return (
    <div className="jf-search">
      <Head title="UK or Europe?" lead="The whole cost, not just the cycle. Estimates, not quotes." />
      <div className="jf-fields est">
        <label className="action">Cycles<select value={cycles} onChange={(e) => setCycles(e.target.value)}>{[1, 2, 3].map((n) => <option key={n}>{n}</option>)}</select></label>
        <label className="action">Years of storage<select value={years} onChange={(e) => setYears(e.target.value)}>{[1, 3, 5, 10].map((n) => <option key={n}>{n}</option>)}</select></label>
        <label className="action">Ship eggs home<select value={ship} onChange={(e) => setShip(e.target.value)}><option value="yes">Yes, about £3,000</option><option value="no">No</option></select></label>
      </div>
      <div className="est__out" aria-live="polite">
        <div><p className="app-meta jf-quiet">In the UK</p><p className="est__n">{range(uk)}</p><p className="small jf-quiet">Treatment, medication and storage.</p></div>
        <div><p className="app-meta jf-quiet">Spain, Greece or Czechia</p><p className="est__n">{range(eu)}</p><p className="small jf-quiet">Also includes travel{ship === 'yes' ? ' and shipping' : ''}.</p></div>
      </div>
      <p className="body tip"><b>Czechia has limits.</b> You may be able to freeze eggs there, but the law only lets a man and a woman use them for treatment together. Single women and female couples can’t have IVF there. Checked 16 December 2026.</p>
      <More items={[{ q: 'Where the Europe figures come from', a: (
        <>
          <ul className="plain">{EU_CLINICS.map((c) => <li key={c.name}><a href={c.url} target="_blank" rel="noopener noreferrer">{c.name}, {c.place}<span className="sr"> (opens in a new tab)</span></a><span>{c.price}. {c.note}.</span></li>)}</ul>
          <p>Published by each clinic, converted at about €1 to £0.86. Medication depends on your body and your treatment plan.</p>
        </>
      ) }]} />
    </div>
  );
}

const WORRIES = {
  'egg-freezing': { to: '/egg-freezing-questions/', art: 'orbit', title: 'Questions about egg freezing?', lead: 'Answers on age, regret, pain and hidden costs.', cta: 'See the answers' },
  ivf: { to: '/ivf-support/', art: 'hold', title: 'IVF is a lot to carry.', lead: 'Support for every stage, including if it didn’t work.', cta: 'Find support' },
  embryo: { to: '/embryo-freezing-questions/', art: 'pair', title: 'What if things change?', lead: 'Embryos need two people’s consent. See what that means.', cta: 'Read about consent' },
} as const;

export function Treatment({ service }: { service: Exclude<ServiceType, 'fertility'> }) {
  const t = TREATMENTS[service];
  return (
    <>
      <PageTop title={t.title} lead={t.lead} {...t.photo}>{service === 'ivf' && <div className="jf-actions"><Btn to="/trying">Check the NHS first</Btn></div>}</PageTop>
      <ClinicResults service={service} />
      {service === 'egg-freezing' && <Section><Estimator /></Section>}
      <Section>
        <Carousel wide title={t.how.title} lead={t.how.lead}>
          {t.how.steps.map((s, i) => <StepCard key={s.title} n={i + 1} of={3} {...s} />)}
        </Carousel>
      </Section>
      <Section>
          <Split
            title={WORRIES[service].title}
            lead={WORRIES[service].lead}
            art={<Art name={WORRIES[service].art} />}
            action={<Btn to={WORRIES[service].to}>{WORRIES[service].cta}</Btn>}
          />
        </Section>
      <Section><NhsSplit service={service} /></Section>
      <Section><Head title="How age affects your chances" lead="Your age when eggs are collected matters most." /><AgeInsights /></Section>
      <Section><Head title="Helpful guides" /><GuideRows ids={t.guides} /></Section>
    </>
  );
}
