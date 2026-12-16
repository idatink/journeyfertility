import { useState } from 'react';
import { Activity, ArrowRight, Building2, Heart, PoundSterling, ShieldCheck, Snowflake, Sprout, Users } from 'lucide-react';
import { JourneyStories } from '../../app/components/JourneyStories';
import { trackEvent } from '../../app/lib/analytics';
import { FAQS, SERVICES, SERVICE_ORDER } from '../content';
import { BUDGETS, PLACES, gbp, listed, lowestPublished, notIncluded, shortName, type ServiceType } from '../data/clinics';
import { PHOTO } from '../photos';
import { Link, useRouter } from '../router';
import { Art, type ArtName, Btn, Carousel, Disc, Go, GuideCard, Head, InsightCard, More, Section, Split } from '../ui';

const ICONS = { fertility: Activity, 'egg-freezing': Snowflake, ivf: Heart, embryo: Users } as const;

const MOMENTS: { quote: string; to: string; link: string; photo?: keyof typeof PHOTO; art?: ArtName; warm?: boolean }[] = [
  { quote: 'I want kids, just not right now.', to: '/egg-freezing', link: 'Egg freezing', photo: 'flower' },
  { quote: 'I want to check where I stand.', to: '/fertility-testing', link: 'Fertility testing', art: 'cycle' },
  { quote: 'We’ve been trying without success.', to: '/trying', link: 'What to do first', art: 'rise', warm: true },
  { quote: 'We need a sperm donor.', to: '/guides/lgbtq-family-building', link: 'Where to start', photo: 'sunset' },
  { quote: 'We’re ready to start our family.', to: '/ivf', link: 'Compare IVF', art: 'pair' },
  { quote: 'I want to keep my options open.', to: '/compare', link: 'See your options', photo: 'light' },
];

const TRUST = [
  [Building2, 'Not a clinic'],
  [PoundSterling, 'Published prices only'],
  [ShieldCheck, 'Links to HFEA results'],
  [Heart, 'Non-profit and free'],
] as const;

export function OptionCards() {
  return (
    <div className="jf-grid jf-grid--five">
      {SERVICE_ORDER.map((id) => (
        <article key={id} className="jf-card">
          <div className="jf-card__body">
            <Disc icon={ICONS[id]} />
            <h3 className="card-title">{SERVICES[id].name}</h3>
            <p className="body jf-quiet">{SERVICES[id].bestIf}</p>
            <Go to={SERVICES[id].path}>Compare</Go>
          </div>
        </article>
      ))}
      <article className="jf-card">
        <div className="jf-card__body">
          <Disc icon={Sprout} />
          <h3 className="card-title">IUI</h3>
          <p className="body jf-quiet">Best if you’re using donor sperm and want a simpler start.</p>
          <Go to="/iui">Compare</Go>
        </div>
      </article>
    </div>
  );
}

function ClinicSearch() {
  const { go } = useRouter();
  const [service, setService] = useState<ServiceType>('egg-freezing');
  const [where, setWhere] = useState('');
  const [budget, setBudget] = useState('all');
  const pick = (s: ServiceType) => {
    setService(s);
    setBudget('all');
  };
  const submit = () => {
    const q = new URLSearchParams();
    if (where.trim()) q.set('q', where.trim());
    if (budget !== 'all') q.set('budget', budget);
    const s = q.toString();
    go(SERVICES[service].path + (s ? `?${s}` : ''));
  };
  return (
    <form className="jf-search" onSubmit={(e) => { e.preventDefault(); submit(); }}>
      <Head title="Compare clinic prices" />
      <div className="jf-tabs" role="group" aria-label="Treatment">
        {SERVICE_ORDER.map((id) => (
          <button key={id} type="button" className="jf-tab action" aria-pressed={id === service} onClick={() => pick(id)}>{SERVICES[id].name}</button>
        ))}
      </div>
      <div className="jf-fields">
        <label className="action">City or clinic
          <input type="text" list="places" value={where} onChange={(e) => setWhere(e.target.value)} placeholder="Anywhere in the UK" autoComplete="off" />
          <datalist id="places">{PLACES.map((p) => <option key={p} value={p} />)}</datalist>
        </label>
        <label className="action">{service === 'fertility' ? 'Budget' : 'Budget, everything included'}
          <select value={budget} onChange={(e) => setBudget(e.target.value)}>
            <option value="all">Any budget</option>
            {BUDGETS[service].map((b) => <option key={b} value={b}>Up to {gbp(b)}</option>)}
          </select>
        </label>
        <Btn type="submit">Search</Btn>
      </div>
    </form>
  );
}

export function Home() {
  const ivf = lowestPublished('ivf')!;
  const egg = lowestPublished('egg-freezing')!;
  return (
    <>
      <p className="wordmark wordmark--phone">JourneyFertility</p>
      <Section className="hero">
        <div className="jf-split jf-split--even">
          <div>
            <h1 className="display">Your fertility options. One simple search.</h1>
            <p className="lead">Compare real UK clinics and their published costs.</p>
            <div className="jf-actions"><Btn to="/compare">Compare options</Btn><Go to="/start">Not sure yet?</Go></div>
          </div>
          <img src={PHOTO.hero.photo} alt={PHOTO.hero.alt} style={{ aspectRatio: 1, objectPosition: PHOTO.hero.position }} />
        </div>
      </Section>
      <Section label="What we promise">
        <ul className="jf-trust">
          {TRUST.map(([Icon, t]) => <li key={t}><span className="jf-disc"><Icon size={22} strokeWidth={1.75} aria-hidden="true" /></span><span className="action">{t}</span></li>)}
        </ul>
      </Section>
      <Section>
        <Carousel title="Where are you right now?" lead="Pick the line that sounds most like you.">
          {MOMENTS.map((m) => {
            const p = m.photo && PHOTO[m.photo];
            return (
              <article key={m.quote} className="jf-card">
                {p ? <img className="jf-card__photo" src={p.photo} alt={p.alt} loading="lazy" style={{ objectPosition: p.position }} /> : <Art name={m.art} warm={m.warm} />}
                <div className="jf-card__body">
                  <h3 className="card-title">“{m.quote}”</h3>
                  <Link className="jf-link action" to={m.to} onClick={() => trackEvent('persona', m.to)}>{m.link} <ArrowRight size={18} strokeWidth={1.75} aria-hidden="true" /></Link>
                </div>
              </article>
            );
          })}
        </Carousel>
      </Section>
      <Section><ClinicSearch /></Section>
      <Section>
        <Split flip title="Not sure where to start?" lead="Answer three private questions. Nothing is saved or sent." art={<Art />} action={<Btn to="/start">Take the self-assessment</Btn>} />
      </Section>
      <Section>
        <Head title="Which path fits?" />
        <OptionCards />
      </Section>
      <Section>
        <Carousel title="Read up before you decide">
          <GuideCard to="/guides/understanding-amh-fsh-afc" title="Fertility testing" {...PHOTO.light} />
          <GuideCard to="/guides/how-many-eggs" title="Egg freezing" {...PHOTO.sky} />
          <GuideCard to="/guides/reading-success-rates" title="Considering IVF" {...PHOTO.resting} />
          <GuideCard to="/guides/egg-freezing-true-cost" title="What it costs" {...PHOTO.wall} />
        </Carousel>
      </Section>
      <Section>
        <Head title="Numbers worth knowing" />
        <div className="jf-grid jf-grid--swipe" tabIndex={0} role="region" aria-label="Numbers worth knowing">
          <InsightCard figure={gbp(egg.fromTotal!)} title="lowest published egg freezing price" source={`${shortName(egg)}, ${egg.priceCheckedLabel}. Plus ${listed(notIncluded(egg, 'egg-freezing'))}.`} />
          <InsightCard figure={gbp(ivf.fromTotal!)} title="lowest published IVF price" source={`${shortName(ivf)}, ${ivf.priceCheckedLabel}. Plus ${listed(notIncluded(ivf, 'ivf'))}.`} />
          <InsightCard figure="35%" title="births per embryo transferred, age 18 to 34" source="UK average, own eggs. HFEA, Fertility treatment 2023." />
        </div>
      </Section>
      <JourneyStories />
      <Section>
        <Split title="Finding care shouldn’t be hard." lead="We’re non-profit. Clinics can’t pay to be listed or ranked." art={<Art name="orbit" />} action={<Go to="/about">Read our story</Go>} />
      </Section>
      <Section>
        <Head title="Questions" />
        <More items={FAQS.slice(0, 5)} />
        <div className="after"><Go to="/faqs">All questions</Go></div>
      </Section>
    </>
  );
}
