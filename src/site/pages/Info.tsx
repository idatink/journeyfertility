import { useState } from 'react';
import { HeartHandshake, Scale, Search, ShieldCheck } from 'lucide-react';
import { trackEvent } from '../../app/lib/analytics';
import { FAQS, SERVICES } from '../content';
import type { ServiceType } from '../data/clinics';
import { PHOTO } from '../photos';
import { clearSaved, useSaved } from '../saved';
import { Art, Btn, Disc, Go, Head, More, PageTop, Section, Split } from '../ui';

const PRINCIPLES = [
  [Scale, 'Costs shown in full', 'Medication, storage and extras are named, not hidden.'],
  [ShieldCheck, 'Listed, not advertised', 'No clinic can pay to be here or to rank higher.'],
  [Search, 'Sources you can check', 'Every price links to where we found it, with a date.'],
  [HeartHandshake, 'No pressure, ever', 'We don’t sell treatment. Take the time you need.'],
] as const;

export function AboutPage() {
  return (
    <>
      <PageTop title="Finding fertility care shouldn’t be hard." lead="So we put real prices and plain answers in one place." {...PHOTO.sunset} />
      <Section className="first">
        <Head title="Why we built this" lead="Clinics count costs differently, so prices are almost impossible to compare." />
        <div className="jf-grid">{PRINCIPLES.map(([icon, t, b]) => <article key={t} className="jf-card"><div className="jf-card__body"><Disc icon={icon} /><h3 className="card-title">{t}</h3><p className="body jf-quiet">{b}</p></div></article>)}</div>
      </Section>
      <Section><Split flip title="Non-profit, start to finish" lead="Free to use. We take no fees from clinics. Founded by Ida Tinker." art={<Art name="rise" />} action={<Go to="/nhs">See what the NHS funds</Go>} /></Section>
      <Section><Split title="Where we stop" lead="We’re not a clinic. Treatment decisions belong with you and a clinician who knows you." {...PHOTO.hero} action={<Btn to="/compare">Compare options</Btn>} /></Section>
    </>
  );
}

export function FaqsPage() {
  return (
    <>
      <PageTop title="Questions, short answers." />
      <Section className="first"><More items={FAQS} /></Section>
      <Section><Split flip title="Want the detail?" lead="Our guides go deeper, in plain language." art={<Art name="trio" />} action={<Btn to="/guides">Read the guides</Btn>} /></Section>
    </>
  );
}

export function PrivacyPage() {
  const saved = useSaved().length;
  return (
    <>
      <PageTop title="Fertility is private. So is this." lead="No account, no forms, no advertising. Updated 16 December 2026." />
      <Section className="first">
        <Head title="In short" />
        <div className="jf-grid">
          {[['We don’t ask who you are', 'You can use everything here without giving your name or email.'], ['Saved lists stay with you', 'They’re kept on your device and never sent to us.'], ['Your answers stay with you', 'The self-assessment runs on your device. Closing it discards them.']].map(([t, b]) => <article key={t} className="jf-card"><div className="jf-card__body"><h3 className="card-title">{t}</h3><p className="body jf-quiet">{b}</p></div></article>)}
        </div>
      </Section>
      <Section>
        <Head title="The detail" />
        <More items={[
          { q: 'What we count', a: <p>We count page views and a few clicks, such as opening a clinic’s price list, with GoatCounter. It uses no cookies and we can’t see who you are. To do this, your browser contacts GoatCounter’s server.</p> },
          { q: 'Who hosts the site', a: <p>GitHub Pages. Like any web host, GitHub receives your IP address when you load a page, and may log it for security.</p> },
          { q: 'What stays on your device', a: <><p>Only the clinics and tests you save, and your choice if you pause the moving artwork. Anyone who uses this device and browser could see them.</p><p><button type="button" className="jf-btn jf-btn--ink action" disabled={!saved} onClick={clearSaved}>{saved ? `Delete ${saved} saved` : 'Nothing saved'}</button></p></> },
          { q: 'Links to other sites', a: <p>Clinics, test providers, the HFEA and the NHS have their own privacy notices, which apply once you leave.</p> },
          { q: 'Your rights', a: <p>You can ask what we hold about you, or ask us to correct or delete it. You can also complain to the Information Commissioner’s Office at <a href="https://ico.org.uk/make-a-complaint/" target="_blank" rel="noopener noreferrer">ico.org.uk</a> or on 0303 123 1113.</p> },
          { q: 'Who we are', a: <p>JourneyFertility is a non-profit comparison service founded by Ida Tinker. We are not a clinic. Registered details and a privacy contact address are still to be confirmed.</p> },
        ]} />
      </Section>
    </>
  );
}

type Goal = ServiceType | 'exploring' | 'trying' | 'donor';
const QUESTIONS = [
  { q: 'What brings you here?', a: [['fertility', 'I want to know where I stand'], ['egg-freezing', 'I’d like to freeze my eggs'], ['trying', 'We’re trying and it’s not working'], ['ivf', 'I’m ready to try with IVF'], ['donor', 'I need donor sperm'], ['embryo', 'I want to store embryos'], ['exploring', 'I’m just exploring']] },
  { q: 'Have you had a fertility check?', a: [['recent', 'Yes, in the last year or so'], ['old', 'Yes, but a while ago'], ['no', 'Not yet']] },
  { q: 'What matters most to you?', a: [['cost', 'Keeping costs down'], ['nhs', 'NHS-funded options'], ['near', 'Somewhere near me'], ['unsure', 'I’m not sure yet']] },
] as const;
const TIPS: Record<string, string> = {
  cost: 'Results start with the lowest published price.',
  nhs: 'Ask your GP first, then use the NHS filter in the results.',
  near: 'Type your city into the search to see clinics nearby.',
  unsure: 'The guides explain what the costs and numbers mean.',
};

/** A private signpost, not a diagnosis. Answers live in this component only. */
export function StartPage() {
  const [answers, setAnswers] = useState<string[]>([]);
  const step = answers.length;
  if (step < 3) {
    const { q, a } = QUESTIONS[step];
    return (
      <div className="quiz">
        <p className="small jf-quiet" role="status">Question {step + 1} of 3. Private to this device.</p>
        <div className="jf-progress" aria-hidden="true"><span style={{ width: `${((step + 1) / 3) * 100}%` }} /></div>
        <h1 className="display">{q}</h1>
        <div className="quiz__a">{a.map(([v, label]) => <button key={v} type="button" className="quiz__o card-title" onClick={() => setAnswers([...answers, v])}>{label}</button>)}</div>
        {step > 0 && <button type="button" className="jf-link action plain-btn" onClick={() => setAnswers(answers.slice(0, -1))}>Back</button>}
      </div>
    );
  }
  const [goal, tested, priority] = answers as [Goal, string, string];
  if (goal === 'trying' || goal === 'donor') {
    const trying = goal === 'trying';
    return (
      <div className="result">
        <PageTop
          title={trying ? 'Start with your GP.' : 'Start with the donor guide.'}
          lead={trying ? 'The NHS can test you both. At 36 or over, ask for a specialist referral straight away.' : 'It covers your routes, the donor rules and the costs.'}
          {...(trying ? PHOTO.wall : PHOTO.sunset)}
        >
          <p className="body tip"><b>Tip.</b> {trying ? (priority === 'cost' || priority === 'nhs' ? 'NHS tests are free, so don’t pay for a kit first.' : 'Go together if you can. The tests are for both of you.') : priority === 'nhs' ? 'Ask your GP what your area funds before you pay for IUI.' : 'Use a licensed clinic. It protects you, your partner and your child.'}</p>
          <div className="jf-actions">
            <Btn to={trying ? '/trying' : '/guides/lgbtq-family-building'} onClick={() => trackEvent('quiz-complete', goal)}>{trying ? 'What to ask for' : 'Read the guide'}</Btn>
            <Go to={trying ? '/nhs' : '/iui'}>{trying ? 'What the NHS funds' : 'Compare IUI'}</Go>
          </div>
          <p className="small jf-quiet">A signpost, not medical advice. Your GP can talk through your own health.</p>
          <button type="button" className="jf-link action plain-btn" onClick={() => setAnswers([])}>Start again</button>
        </PageTop>
      </div>
    );
  }
  const treatment = goal !== 'fertility' && goal !== 'exploring';
  const testFirst = !treatment || tested === 'no';
  const to: ServiceType = testFirst ? 'fertility' : (goal as ServiceType);
  const done = () => trackEvent('quiz-complete', to);
  return (
    <div className="result">
      <PageTop
        title={testFirst ? 'Start with a fertility test.' : `Compare ${to === 'ivf' ? 'IVF' : SERVICES[to].name.toLowerCase()}.`}
        lead={testFirst ? 'It gives you a baseline to talk through with a clinician.' : tested === 'old' ? 'You’re ready to compare. A fresh test may help too.' : 'You’ve done the groundwork. Now see the prices.'}
        {...(testFirst ? PHOTO.light : PHOTO.sky)}
      >
        <p className="body tip"><b>Tip.</b> {TIPS[priority]}{priority === 'cost' && !testFirst ? ' Remember medication is extra.' : ''}</p>
        <div className="jf-actions">
          <Btn to={SERVICES[to].path} onClick={done}>{testFirst ? 'Compare tests' : 'See prices'}</Btn>
          {testFirst && treatment ? <Go to={SERVICES[goal as ServiceType].path}>{`Or ${goal === 'ivf' ? 'IVF' : SERVICES[goal as ServiceType].name.toLowerCase()}`}</Go> : <Go to={priority === 'nhs' ? '/nhs' : '/guides'}>{priority === 'nhs' ? 'What the NHS funds' : 'Read the guides'}</Go>}
        </div>
        <p className="small jf-quiet">A signpost, not medical advice. Your GP can talk through your own health.</p>
        <button type="button" className="jf-link action plain-btn" onClick={() => setAnswers([])}>Start again</button>
      </PageTop>
    </div>
  );
}

export function NotFound() {
  return <PageTop title="We can’t find that page." lead="It may have moved."><div className="jf-actions"><Btn to="/">Go home</Btn><Go to="/guides">Read the guides</Go></div></PageTop>;
}
