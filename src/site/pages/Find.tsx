import { useMemo, useState } from 'react';
import { SERVICES, SERVICE_ORDER } from '../content';
import { fullEstimate, getServiceData, gbp, hfeaNear, shortName, type ServiceType } from '../data/clinics';
import { branchFor, clinicMatches, findGuides, findPages, has, words, type PageHit } from '../search';
import { formatPrice, FERTILITY_TESTS } from '../../app/lib/tests';
import { ClinicRow, GuideRow, Out, TESTS, TestRow, funding } from '../parts';
import { Link } from '../router';
import { clearSaved, useSaved } from '../saved';
import { PHOTO } from '../photos';
import { Art, Btn, Chevron, Head, PageTop, Pills, SaveButton, Section, Split } from '../ui';
import { OptionCards } from './Home';
import { SearchBar } from './Treatment';

const PAGES: PageHit[] = [
  { to: '/trying', title: 'Trying without success', meta: 'Start here', note: 'What to ask your GP', words: 'trying gp nhs infertility infertile referral semen sperm test miscarriage loss partner pcos endometriosis unexplained ivf failed irregular periods male couple' },
  { to: '/guides/lgbtq-family-building', title: 'Using donor sperm', meta: 'Start here', note: 'Routes, rules and costs in the UK', words: 'donor sperm same-sex lgbtq single woman partner couple iui surrogate surrogacy reciprocal legal parent anonymous' },
  { to: '/iui', title: 'IUI', meta: 'Treatment', note: 'What it is, and clinic prices', words: 'iui donor sperm treatment cost insemination' },
  { to: '/nhs', title: 'What the NHS funds', meta: 'Start here', note: 'Testing, IVF and freezing', words: 'nhs free funded funding icb postcode cancer' },
  { to: '/guides/after-unsuccessful-transfer', title: 'When a transfer doesn’t work', meta: 'Guide', note: 'What happens next', words: 'failed ivf transfer unsuccessful miscarriage loss next' },
  { to: '/ivf-worries/', title: 'IVF worries, answered', meta: 'Support', note: 'For every stage, gently', words: 'ivf worry worried anxiety anxious stress support counselling add-ons addons two week wait failed stop cope' },
  { to: '/egg-freezing-worries/', title: 'Egg freezing worries, answered', meta: 'Support', note: 'Regret, pain, hidden costs', words: 'egg freezing worry worried anxiety anxious regret pain hidden costs alone single support lab quality mature few' },
  { to: '/embryo-freezing-worries/', title: 'Embryo freezing worries, answered', meta: 'Support', note: 'Consent, separating, storage', words: 'embryo freezing worry worried anxiety anxious consent separate separation divorce break-up unused leftover donate partner support' },
  { to: '/fertility-testing', title: 'Fertility testing', meta: 'Compare', note: 'Home kits and clinic checks', words: 'test testing tests hormone hormones menopause egg reserve check' },
  { to: '/egg-freezing', title: 'Egg freezing', meta: 'Compare', note: 'Clinics and full costs', words: 'egg freezing freeze cost budget' },
  { to: '/ivf', title: 'IVF', meta: 'Compare', note: 'Clinics and full costs', words: 'ivf icsi cost budget' },
  { to: '/embryo-freezing', title: 'Embryo freezing', meta: 'Compare', note: 'Clinics and full costs', words: 'embryo freezing freeze cost budget' },
];
const PageRow = ({ page }: { page: PageHit }) => (
  <article className="row"><Link className="jf-row" to={page.to}><span className="jf-row__text"><span className="app-meta">{page.meta}</span><span className="app-row-title">{page.title}</span><span className="jf-row__facts app-fact"><span className="jf-quiet">{page.note}</span></span></span><Chevron /></Link></article>
);

type Kind = 'tests' | 'clinics' | 'guides';

/** One box for tests, clinics and guides. */
export function SearchPage() {
  const [text, setText] = useState('');
  const [kind, setKind] = useState<Kind>('tests');
  const [service, setService] = useState<ServiceType>('egg-freezing');
  const ws = words(text);
  const hit = (s: string) => ws.every((w) => has(s.toLowerCase(), w));
  const tests = TESTS.filter((t) => hit(`${t.provider} ${t.productName} ${t.biomarkers.join(' ')} test kit`));
  const clinics = useMemo(() => getServiceData(service).sort((a, b) => (a.fromTotal ?? 1e9) - (b.fromTotal ?? 1e9)), [service]).filter((c) => !text.trim() || clinicMatches(c, funding(c), text));
  const pages = findPages(text, PAGES).slice(0, 2);
  // A guide already suggested at the top isn't listed twice.
  const guides = findGuides(text).filter((a) => !pages.some((p) => p.to === `/guides/${a.id}`));
  const counts = { tests: tests.length, clinics: clinics.length, guides: guides.length };
  const none = !counts.tests && !counts.clinics && !counts.guides && !pages.length;
  // Typing a word that only one list knows moves you to that list.
  const shown: Kind = counts[kind] || !ws.length ? kind : ((['tests', 'clinics', 'guides'] as Kind[]).find((k) => counts[k]) ?? kind);
  return (
    <>
      <PageTop title="Search tests, clinics and guides." lead="Try a hormone, a city or a treatment." />
      <div className="finder">
        <SearchBar value={text} onChange={setText} label="Search tests, clinics and guides" placeholder="AMH, Leeds, storage" />
        <Pills label="What to search" value={shown} onChange={setKind} options={[{ id: 'tests', label: 'Tests', count: counts.tests }, { id: 'clinics', label: 'Clinics', count: counts.clinics }, { id: 'guides', label: 'Guides', count: counts.guides }]} />
        {shown === 'clinics' && (
          <label className="pick action">Prices for
            <select value={service} onChange={(e) => setService(e.target.value as ServiceType)}>{SERVICE_ORDER.map((s) => <option key={s} value={s}>{SERVICES[s].name}</option>)}</select>
          </label>
        )}
        <p className="sr" role="status">{pages.length > 0 && 'Suggested pages first. '}{counts[shown]} {shown} found</p>
        {pages.length > 0 && <div className="rows rows--2 find best">{pages.map((p) => <PageRow key={p.to} page={p} />)}</div>}
        <div className="rows rows--2 find">
          {shown === 'tests' && tests.map((t) => <TestRow key={t.id} test={t} />)}
          {shown === 'clinics' && clinics.map((c) => <ClinicRow key={c.slug} clinic={c} service={service} branch={branchFor(c, text)} />)}
          {shown === 'guides' && guides.map((a) => <GuideRow key={a.id} article={a} />)}
        </div>
        {none && (
          <div className="empty">
            <p className="card-title ink">No exact match. These might help.</p>
            <div className="rows rows--2 find">{PAGES.slice(0, 4).map((p) => <PageRow key={p.to} page={p} />)}</div>
            <div className="jf-actions"><Out href={hfeaNear(text.trim())}>{`Looking for a town? Search near ${text.trim()}`}</Out></div>
          </div>
        )}
      </div>
    </>
  );
}

export function ComparePage() {
  return (
    <>
      <PageTop title="Which path fits?" lead="Freezing is for later. IVF is for now. Testing is the low-cost first step." {...PHOTO.flower} />
      <Section className="first"><OptionCards /></Section>
      <Section><Split flip title="Still not sure?" lead="Answer three private questions. Nothing is saved or sent." art={<Art name="orbit" />} action={<Btn to="/start">Take the self-assessment</Btn>} /></Section>
    </>
  );
}

function Side({ rows, names }: { names: string[]; rows: { label: string; cells: string[]; strong?: boolean }[] }) {
  return (
    <div className="side" tabIndex={0} role="region" aria-label="Side by side, scrollable">
      <table className="body">
        <thead><tr><td />{names.map((n) => <th key={n} scope="col">{n}</th>)}</tr></thead>
        <tbody>{rows.map((r) => <tr key={r.label} className={r.strong ? 'strong' : ''}><th scope="row">{r.label}</th>{r.cells.map((c, i) => <td key={i}>{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

export function SavedPage() {
  const saved = useSaved();
  const tests = FERTILITY_TESTS.filter((t) => saved.includes(`test:${t.id}`));
  const groups = SERVICE_ORDER.map((s) => ({ s, clinics: getServiceData(s).filter((c) => saved.includes(`${s}:${c.slug}`)) })).filter((g) => g.clinics.length);
  const empty = !tests.length && !groups.length;
  return (
    <>
      <PageTop title={empty ? 'Nothing saved yet.' : 'Your saved list.'} lead="Saved on this device only. We never see it." />
      {empty ? (
        <Section className="first"><Split flip title="Save to compare" lead="Tap Save on any test or clinic to see them side by side here." art={<Art name="pair" />} action={<Btn to="/compare">Start comparing</Btn>} /></Section>
      ) : (
        <>
          {groups.map(({ s, clinics }) => (
            <Section key={s} className="first">
              <Head title={SERVICES[s].name} />
              <Side names={clinics.map(shortName)} rows={[
                { label: 'Published total', cells: clinics.map((c) => (c.fromTotal !== null ? `from ${gbp(c.fromTotal)}` : 'Not published')), strong: true },
                ...(s === 'fertility' ? [] : [{ label: 'Likely total', strong: true, cells: clinics.map((c) => { const e = fullEstimate(c, s); return e ? `${gbp(e.low)} to ${gbp(e.high)}` : 'Ask the clinic'; }) }]),
                ...clinics[0].components.filter((p) => p.key !== 'more').map((p) => ({ label: p.label, cells: clinics.map((c) => { const x = c.components.find((y) => y.key === p.key)!; return x.included ? 'Included' : x.amount !== null ? gbp(x.amount) : 'Not published'; }) })),
                ...(s === 'fertility' ? [] : [{ label: 'Medication', cells: clinics.map(() => 'Quoted separately') }]),
                { label: 'Funding', cells: clinics.map(funding) },
                { label: 'City', cells: clinics.map((c) => c.city) },
                { label: 'Price checked', cells: clinics.map((c) => (c.fromTotal !== null ? c.priceCheckedLabel ?? '' : 'Ask the clinic')) },
              ]} />
              <div className="jf-actions saves">{clinics.map((c) => <span key={c.slug} className="saves__i"><span className="body">{shortName(c)}</span><SaveButton id={`${s}:${c.slug}`} name={shortName(c)} /></span>)}</div>
            </Section>
          ))}
          {tests.length > 0 && (
            <Section className="first">
              <Head title="Tests" />
              <Side names={tests.map((t) => t.provider)} rows={[
                { label: 'Price', cells: tests.map((t) => formatPrice(t) ?? 'Not published'), strong: true },
                { label: 'Includes AMH', cells: tests.map((t) => (t.biomarkers.includes('AMH') ? 'Yes' : 'No')) },
                { label: 'Hormones checked', cells: tests.map((t) => String(t.biomarkers.length)) },
                { label: 'Results', cells: tests.map((t) => (t.turnaroundDays !== null ? `${t.turnaroundDays} days` : 'Ask')) },
                { label: 'Clinician review', cells: tests.map((t) => (t.clinicianReview === null ? 'Not stated' : t.clinicianReview ? 'Yes' : 'No')) },
              ]} />
              <div className="jf-actions saves">{tests.map((t) => <span key={t.id} className="saves__i"><span className="body">{t.provider}</span><SaveButton id={`test:${t.id}`} name={t.provider} /></span>)}</div>
            </Section>
          )}
          <div className="after"><button type="button" className="jf-link action plain-btn" onClick={clearSaved}>Clear everything</button></div>
        </>
      )}
    </>
  );
}

export function YouPage() {
  const saved = useSaved().length;
  const links: [string, string, string][] = [
    ['/start', 'Find your starting point', 'Three private questions'],
    ['/saved', 'Your saved list', saved ? `${saved} saved on this device` : 'Nothing saved yet'],
    ['/nhs', 'What the NHS funds', 'Check before you pay'],
    ['/faqs', 'Questions', 'Short answers'],
    ['/about', 'About us', 'Non-profit, and not a clinic'],
    ['/privacy', 'Your privacy', 'What we do and don’t collect'],
  ];
  return (
    <>
      <PageTop title="Your space, kept private." lead="No account, no sign-in. What you save stays on this device." />
      <div className="rows rows--2 find">
        {links.map(([to, title, note]) => (
          <article className="row" key={to}><Link className="jf-row" to={to}><span className="jf-row__text"><span className="app-row-title">{title}</span><span className="jf-row__facts app-fact"><span className="jf-quiet">{note}</span></span></span><Chevron /></Link></article>
        ))}
      </div>
    </>
  );
}
