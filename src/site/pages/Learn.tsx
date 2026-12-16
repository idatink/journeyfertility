import { useState } from 'react';
import { PHOTO } from '../photos';
import { ARTICLES, CATEGORIES, guide, shortTitle, type Article } from '../data/guides';
import { NHS_BY_SERVICE, NHS_GENERAL, NHS_REVIEWED, type NhsGuide } from '../data/nhs';
import { SERVICES, SERVICE_ORDER } from '../content';
import { GuideRow, GuideRows } from '../parts';
import { Btn, Go, GuideCard, Head, More, PageTop, Pills, Section } from '../ui';

const COVER: Record<Article['category'], (typeof PHOTO)[keyof typeof PHOTO]> = {
  'Fertility testing': PHOTO.light,
  'Egg freezing': PHOTO.sky,
  IVF: PHOTO.resting,
  'Embryo freezing': PHOTO.flower,
  'IUI & donor sperm': PHOTO.sunset,
  'Costs & planning': PHOTO.wall,
};
const NEXT: Record<Article['category'], { to: string; label: string }> = {
  'Fertility testing': { to: '/fertility-testing', label: 'Compare tests' },
  'Egg freezing': { to: '/egg-freezing', label: 'Compare egg freezing' },
  'IVF': { to: '/ivf', label: 'Compare IVF' },
  'Embryo freezing': { to: '/embryo-freezing', label: 'Compare embryo freezing' },
  'IUI & donor sperm': { to: '/iui', label: 'Compare IUI prices' },
  'Costs & planning': { to: '/compare', label: 'Compare options' },
};

export function GuidesPage() {
  const [cat, setCat] = useState<(typeof CATEGORIES)[number]>('All');
  const list = cat === 'All' ? ARTICLES : ARTICLES.filter((a) => a.category === cat);
  return (
    <>
      <PageTop title="Read up before you decide." lead="Plain guides to your options and what they cost." />
      <Section className="first">
        <div className="jf-grid jf-grid--guides">
          <GuideCard to="/guides/when-to-get-checked" title="When to get checked" {...PHOTO.light} />
          <GuideCard to="/guides/lgbtq-family-building" title="Using donor sperm" {...PHOTO.sunset} />
          <GuideCard to="/guides/how-many-eggs" title="How many eggs?" {...PHOTO.sky} />
        </div>
      </Section>
      <Section>
        <Head title="All guides" />
        <div className="finder">
          <Pills label="Topic" value={cat} onChange={setCat} options={CATEGORIES.map((c) => ({ id: c, label: c }))} />
          <div className="rows rows--2 find">{list.map((a) => <GuideRow key={a.id} article={a} />)}</div>
        </div>
      </Section>
    </>
  );
}

export function ArticlePage({ id }: { id: string }) {
  const a = guide(id)!;
  const c = COVER[a.category];
  const next = a.next ?? NEXT[a.category];
  const more = ARTICLES.filter((x) => x.category === a.category && x.id !== id).map((x) => x.id);
  return (
    <>
      <PageTop title={shortTitle(a)} lead={a.excerpt} back={{ to: '/guides', label: 'All guides' }} {...c}>
        <p className="small jf-quiet">{a.category}. {a.readTime} read.</p>
      </PageTop>
      <div className="article">
        {a.sections.map((s) => (
          <section key={s.heading} className="article__part">
            <h2 className="card-title">{s.heading}</h2>
            <div>{s.body.map((p) => <p key={p.slice(0, 40)} className="body">{p}</p>)}</div>
          </section>
        ))}
      </div>
      <div className="jf-actions fine"><Btn to={next.to}>{next.label}</Btn></div>
      {a.sources && <p className="small jf-quiet fine">Checked {a.sources.checked}. Sources: {a.sources.list.map((s, i) => <span key={s.url}>{i > 0 && ', '}<a href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a></span>)}.</p>}
      <p className="small jf-quiet fine">General information, not medical advice. Talk your own situation through with a clinician.</p>
      {more.length > 0 && <Section><Head title="Read next" /><GuideRows ids={more} /></Section>}
    </>
  );
}

function Nhs({ g }: { g: NhsGuide }) {
  return (
    <>
      <p className="nhs__sum">{g.summary}</p>
      <ul className="plain">{g.points.map((p) => <li key={p}>{p}</li>)}</ul>
      <p><b>How to start.</b> {g.howToStart}</p>
      <p className="small jf-quiet">Sources: {g.sources.map((s, i) => <span key={s.url}>{i > 0 && ', '}<a href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a></span>)}.</p>
    </>
  );
}

export function NhsPage() {
  return (
    <>
      <PageTop title="Check the NHS before you pay." lead="What’s funded depends on where you live. Start with your GP." {...PHOTO.wall} />
      <Section className="first">
        <Head title="What the guidance says" lead={`From NICE, the HFEA and the NHS. Checked ${NHS_REVIEWED}.`} />
        <div className="nhs__first"><Btn to="/trying">Trying without success?</Btn><Go to="/guides/lgbtq-family-building">Using donor sperm</Go></div>
        <More items={[
          { q: 'How NHS funding works', a: <Nhs g={NHS_GENERAL} /> },
          ...SERVICE_ORDER.map((s) => ({ q: SERVICES[s].name, a: <Nhs g={NHS_BY_SERVICE[s]} /> })),
        ]} />
        <div className="after"><Go to="/compare">Compare private options</Go></div>
      </Section>
    </>
  );
}
