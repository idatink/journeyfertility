import { useState } from 'react';
import { BookOpen, Building2, ExternalLink, TestTube } from 'lucide-react';
import { FERTILITY_TESTS, formatPrice, type FertilityTest } from '../app/lib/tests';
import { HFEA, fullEstimate, gbp, listed, notIncluded, shortName, type PricedClinic, type ServiceType } from './data/clinics';
import { guide, shortTitle, type Article } from './data/guides';
import { PHOTO } from './photos';
import { NHS_BY_SERVICE } from './data/nhs';
import { Chevron, Go, InsightCard, More, ResultRow, SaveButton, Split } from './ui';
import { Link } from './router';

export const Out = ({ href, children }: { href: string; children: string }) => (
  <a className="jf-link action out" href={href} target="_blank" rel="noopener noreferrer nofollow">
    {children} <ExternalLink size={17} strokeWidth={1.75} aria-hidden="true" /><span className="sr"> (opens in a new tab)</span>
  </a>
);

const FUNDING = { nhs: 'NHS', private: 'private' } as const;
export const funding = (c: PricedClinic) => {
  const s = c.fundingRoutes.map((f) => FUNDING[f]).join(' and ');
  return s === 'private' ? 'Private' : s;
};

export function ClinicRow({ clinic, service, branch }: { clinic: PricedClinic; service: ServiceType; branch?: string }) {
  const est = fullEstimate(clinic, service);
  const name = shortName(clinic);
  const missing = notIncluded(clinic, service);
  return (
    <ResultRow
      icon={Building2}
      meta={branch ? `${branch} branch` : clinic.city}
      title={name}
      fact={funding(clinic)}
      price={clinic.fromTotal !== null ? `from ${gbp(clinic.fromTotal)}` : 'Price not published'}
      note={est ? <>{est.own ? 'Clinic’s average' : 'Likely total'} <b>{gbp(est.low)} to {gbp(est.high)}</b></> : undefined}
    >
      {clinic.fromTotal !== null ? (
        <dl className="bill body">
          {clinic.components.map((c) => (
            <div key={c.key}><dt>{c.label}</dt><dd>{c.included ? 'Included' : c.amount !== null ? gbp(c.amount) : 'Not published'}</dd></div>
          ))}
          {service !== 'fertility' && <div><dt>Medication</dt><dd>Quoted separately</dd></div>}
          <div className="bill__total"><dt>Published total</dt><dd>from {gbp(clinic.fromTotal)}</dd></div>
          {est && <div className="bill__total"><dt>{est.own ? 'Clinic’s average total' : 'Likely total'}</dt><dd>{gbp(est.low)} to {gbp(est.high)}</dd></div>}
        </dl>
      ) : (
        <p className="body jf-quiet">{name} doesn’t publish a price for this. Ask them for a full quote in writing.</p>
      )}
      {est && <p className="small jf-quiet">{est.own ? 'The clinic prints this average but doesn’t say exactly what it covers.' : `Our estimate, not a quote. It adds ${listed(missing)} for one cycle${service === 'ivf' ? ', but not ICSI or freezing spare embryos' : ''}.`}</p>}
      {clinic.priceCheckedLabel?.startsWith('Jan 2024') && clinic.fromTotal !== null && <p className="small jf-quiet">This price list is nearly three years old. Expect to pay more.</p>}
      {clinic.branches && <p className="small jf-quiet">Some branches only do scans and tests. Ask where your treatment would happen.</p>}
      <div className="jf-actions">
        <SaveButton id={`${service}:${clinic.slug}`} name={name} />
        {clinic.priceSourceUrl && clinic.fromTotal !== null && <Out href={clinic.priceSourceUrl}>Price list</Out>}
        <Out href={HFEA}>Check on HFEA</Out>
      </div>
      {clinic.fromTotal !== null && <p className="small jf-quiet">Clinic’s own price list, checked {clinic.priceCheckedLabel}.</p>}
    </ResultRow>
  );
}

const SAMPLE: Record<string, string> = { 'finger-prick': 'finger-prick', 'venous-draw': 'blood draw' };
export const testMeta = (t: FertilityTest) =>
  [t.collection === 'clinic' ? 'Clinic' : 'At-home kit', t.sampleType ? SAMPLE[t.sampleType] : null].filter(Boolean).join(' · ');
export const days = (t: FertilityTest) => (t.turnaroundDays !== null ? `Results in ${t.turnaroundDays} days` : 'Ask about timing');

export function TestRow({ test }: { test: FertilityTest }) {
  const price = formatPrice(test);
  return (
    <ResultRow icon={TestTube} meta={testMeta(test)} title={test.provider} fact={days(test)} price={price ?? 'Price not published'} note={test.biomarkers.includes('AMH') ? 'Includes AMH (egg reserve)' : 'No AMH (egg reserve)'}>
      <p className="body">{test.productName}</p>
      <div className="jf-chips">{test.biomarkers.map((b) => <span key={b} className="jf-chip app-chip">{b}</span>)}</div>
      {!test.biomarkers.includes('AMH') && <p className="body jf-quiet">Doesn’t include AMH, so it won’t estimate your egg reserve.</p>}
      {test.clinicianReview && <p className="body jf-quiet">A clinician reviews your results.</p>}
      <div className="jf-actions">
        <SaveButton id={`test:${test.id}`} name={test.provider} />
        <Out href={test.providerUrl}>Visit provider</Out>
      </div>
      {test.lastSourced && (
        <p className="small jf-quiet">
          Provider’s own page, checked {new Date(test.lastSourced).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })}. Confirm before buying.
        </p>
      )}
    </ResultRow>
  );
}
export const TESTS = [...FERTILITY_TESTS].sort((a, b) => (a.price ?? 1e9) - (b.price ?? 1e9));

export const GuideRow = ({ article }: { article: Article }) => (
  <article className="row">
    <Link className="jf-row" to={`/guides/${article.id}`}>
      <span className="jf-row__disc"><BookOpen size={24} strokeWidth={1.6} aria-hidden="true" /></span>
      <span className="jf-row__text">
        <span className="app-meta">{article.category}</span>
        <span className="app-row-title">{shortTitle(article)}</span>
        <span className="jf-row__facts app-fact"><span className="jf-quiet">{article.readTime} read</span></span>
      </span>
      <Chevron />
    </Link>
  </article>
);
export const GuideRows = ({ ids }: { ids: string[] }) => (
  <div className="rows rows--3">{ids.map((id) => guide(id)).filter((a): a is Article => !!a).map((a) => <GuideRow key={a.id} article={a} />)}</div>
);

/** HFEA, Fertility treatment 2023: births per embryo transferred, own eggs. */
export const AgeInsights = () => (
  <div className="jf-grid jf-grid--swipe" tabIndex={0} role="region" aria-label="Success by age">
    <InsightCard figure="35%" title="births per embryo transferred, age 18 to 34" source="UK average, own eggs. HFEA, Fertility treatment 2023." />
    <InsightCard figure="5%" title="births per embryo transferred, age 43 to 44" source="UK average, own eggs. HFEA, Fertility treatment 2023." />
    <InsightCard figure="Under 35" title="gives the best odds for freezing eggs" source="Your age when eggs are collected matters most. It is never a guarantee." />
  </div>
);

const NHS_PHOTO = { fertility: PHOTO.wall, 'egg-freezing': PHOTO.light, ivf: PHOTO.resting, embryo: PHOTO.sky } as const;
export const NhsSplit = ({ service }: { service: ServiceType }) => (
  <Split flip title="What the NHS covers" lead={NHS_BY_SERVICE[service].summary} {...NHS_PHOTO[service]} action={<Go to="/nhs">See what’s funded</Go>} />
);

export function ServiceMore({ title, items }: { title: string; items: Parameters<typeof More>[0]['items'] }) {
  return <><div className="jf-head"><h2 className="heading">{title}</h2></div><More items={items} /></>;
}

export function useToggle(initial = false) {
  const [on, set] = useState(initial);
  return [on, () => set((v) => !v)] as const;
}
