import { Building2 } from 'lucide-react';
import { gbp } from '../data/clinics';
import { IUI_PRICES, IUI_SOURCES } from '../data/iui';
import type { Source } from '../data/nhs';
import { GuideRows, Out } from '../parts';
import { PHOTO } from '../photos';
import { Btn, Carousel, Go, Head, InsightCard, More, PageTop, ResultRow, Section, Split, StepCard } from '../ui';
import { ServicePills } from './Treatment';

const A = ({ href, children }: { href: string; children: string }) => <a href={href} target="_blank" rel="noopener noreferrer">{children}<span className="sr"> (opens in a new tab)</span></a>;
const Sources = ({ list }: { list: Source[] }) => (
  <p className="small jf-quiet fine">Checked 16 December 2026. Sources: {list.map((s, i) => <span key={s.url}>{i > 0 && ', '}<A href={s.url}>{s.label}</A></span>)}. General information, not medical advice.</p>
);

const TRYING_SOURCES: Source[] = [
  { label: 'NICE NG257 (March 2026)', url: 'https://www.nice.org.uk/guidance/ng257/resources/fertility-problems-assessment-and-treatment-pdf-66144022104517' },
  { label: 'NHS: infertility', url: 'https://www.nhs.uk/conditions/infertility/diagnosis/' },
  { label: 'NHS: planning a pregnancy', url: 'https://www.nhs.uk/pregnancy/trying-for-a-baby/planning-your-pregnancy/' },
  { label: 'NHS: vitamins in pregnancy', url: 'https://www.nhs.uk/pregnancy/keeping-well/vitamins-supplements-and-nutrition/' },
];

/** For people who are trying and not getting pregnant. The NHS comes first here, and no prices do. */
export function TryingPage() {
  return (
    <>
      <PageTop title="Trying without success? Start with your GP." lead="The NHS can test you both. At 36 or over, ask for a specialist referral straight away." {...PHOTO.wall}>
        <div className="jf-actions"><Btn onClick={() => document.getElementById('bring')?.scrollIntoView()}>What to tell your GP</Btn></div>
      </PageTop>
      <Section className="first">
        <Head title="When to go" />
        <div className="jf-grid jf-grid--swipe" tabIndex={0} role="region" aria-label="When to see your GP">
          <InsightCard figure="1 year" title="of trying: you should both be offered tests" source="That’s regular sex without contraception. A miscarriage doesn’t restart the clock." />
          <InsightCard figure="36 or over" title="ask for a specialist referral straight away" source="NICE says it should be offered at your first visit. You don’t need to wait a year." />
          <InsightCard figure="Any age" title="go now if you know of a possible cause" source="For example a condition that affects fertility, cancer treatment, or a possible STI. This applies to either of you." />
        </div>
      </Section>
      <Section>
        <Carousel wide title="What happens next" lead="Go together if you can. The tests are for both of you.">
          <StepCard n={1} of={3} art="pair" title="See your GP" body="They’ll ask about your health, cycle, sex life and medicines, and may examine you." />
          <StepCard n={2} of={3} art="pulse" title="First tests" body="Usually a blood test to check you’re ovulating, a semen test, and a chlamydia test." />
          <StepCard n={3} of={3} art="orbit" title="See a specialist" body="They may scan your womb and check your tubes, then talk through treatment." />
        </Carousel>
      </Section>
      <section className="jf-section bring" id="bring" tabIndex={-1}>
        <Head title="What to tell your GP" lead="Our checklist, based on what the NHS says they’ll ask." />
        <div className="jf-grid">
          {([
            ['Both of you', ['When you started trying', 'All medicines and supplements', 'Past conditions, STIs and surgery', 'Smoking, vaping and alcohol', 'Children from any relationship']],
            ['If you’d carry the pregnancy', ['Dates of your last few periods', 'When you stopped contraception', 'Any pregnancies or losses', 'When your last cervical screening was']],
            ['If you’d provide the sperm', ['Any testosterone, steroids or hair loss tablets', 'Past problems with your testicles', 'Any trouble with sex']],
          ] as const).map(([t, items]) => <article key={t} className="jf-card"><div className="jf-card__body"><h3 className="card-title">{t}</h3><ul className="plain body">{items.map((i) => <li key={i}>{i}</li>)}</ul></div></article>)}
        </div>
        <p className="body say"><b>A line you can use.</b> “We’ve been trying for [months]. I’m [age]. NICE guidance says we can be offered tests, and a referral straight away from 36.”</p>
      </section>
      <Section>
        <Head title="NHS IVF, where you live" lead="Not everyone needs IVF. If you do, the rules depend on your area." />
        <More items={[
          { q: 'What NICE recommends', a: <><p>Under 40, up to 3 full cycles, with more considered after that. At 40 or 41, 1 full cycle if you haven’t had IVF before.</p><p>That usually means 2 years of trying, or a known cause that other treatment can’t help. Local areas don’t have to follow it.</p></> },
          { q: 'England', a: <><p>Your Integrated Care Board decides. In government data from September 2025, most areas funded 1 cycle. Some funded 2 or 3. Many boards have changed since.</p><p>Some set earlier limits. Birmingham and Solihull asks for a referral by your 39th birthday, so go early. Find your board with the <A href="https://www.nhs.uk/nhs-services/find-your-local-integrated-care-board/">NHS finder</A>, then search its site for “fertility”.</p></> },
          { q: 'Scotland', a: <p>Up to 3 cycles if you’re under 40 and meet the national rules. Sometimes 1 between 40 and 42. The rules are being reviewed, with a report due by early summer 2027. <A href="https://www.gov.scot/news/nhs-ivf-access-criteria-review/">Read the announcement</A>.</p> },
          { q: 'Wales', a: <p>One national policy sets who qualifies. Ask your GP or health board for the current version, as we couldn’t confirm the number of cycles.</p> },
          { q: 'Northern Ireland', a: <p>1 full cycle if you meet the rules, since a change announced in February 2024. <A href="https://belfasttrust.hscni.net/services/rfc/first-steps/nhs-funded-treatment/">Belfast Trust lists who qualifies</A>.</p> },
        ]} />
      </Section>
      <Section>
        <Head title="While you wait" />
        <More items={[
          { q: 'Looking after yourselves', a: <ul className="plain"><li>Take 400 micrograms of folic acid a day if you could get pregnant.</li><li>Ask your GP if you need the 5mg dose. Some people do, for example with diabetes, epilepsy medicine or a family history of spina bifida.</li><li>Don’t stop a prescribed medicine before you’ve asked your GP.</li><li>The NHS advises not drinking alcohol if you’re trying. It can also help you both stop smoking.</li></ul> },
          { q: 'Do I need a home hormone test?', a: <p>Not for this. NICE says an AMH test shouldn’t be used to predict getting pregnant naturally. It helps clinics plan treatment such as IVF. See your GP first.</p> },
          { q: 'Someone to talk to', a: <p>NICE says you should be offered counselling before, during and after tests and treatment, so ask. The charity <A href="https://fertilityaction.org/fertility-support-groups/">Fertility Action</A> runs online groups for people who are trying.</p> },
        ]} />
      </Section>
      <Section><Split title="If you do need to pay" lead="Once you know what’s going on, compare what clinics publish." {...PHOTO.resting} action={<Go to="/ivf">Compare IVF</Go>} /></Section>
      <Sources list={TRYING_SOURCES} />
    </>
  );
}

/** IUI: what it is, who it suits and what clinics publish. */
export function IuiPage() {
  return (
    <>
      <PageTop title="IUI, the simpler first step." lead="Sperm goes straight into your womb around ovulation. It’s often tried before IVF, especially with donor sperm." {...PHOTO.light} />
      <div className="finder">
        <ServicePills value="iui" />
        <p className="sr" role="status">{IUI_PRICES.length} clinics with a published price</p>
        <p className="body jf-quiet iui__note">One natural cycle, before donor sperm. Listed by name, because each price includes different things.</p>
        <div className="rows rows--2 find">
          {IUI_PRICES.map((c) => (
            <ResultRow key={c.name} icon={Building2} meta={c.city} title={c.name} fact="One cycle" price={`${c.from ? 'from ' : ''}${gbp(c.price)}`} note={c.average ? `clinic’s average total ${c.average}` : 'plus medication and donor sperm'}>
              <p className="body"><b>Includes.</b> {c.includes}</p>
              <p className="body"><b>Extra.</b> {c.extra}</p>
              <div className="jf-actions"><Out href={c.url}>Price list</Out></div>
              <p className="small jf-quiet">Clinic’s own page, checked Dec 2026. Confirm before you book.</p>
            </ResultRow>
          ))}
        </div>
      </div>
      <Section>
        <Carousel wide title="How IUI works" lead="Generally very safe. The main risk is twins or more, mostly with fertility drugs.">
          <StepCard n={1} of={3} art="pulse" title="Checks" body="The clinic checks your tubes are open and that you’re ovulating." />
          <StepCard n={2} of={3} art="rise" title="Timing" body="A test or an injection times ovulation. Some people also take fertility drugs." />
          <StepCard n={3} of={3} art="meet" title="Insemination" body="The best sperm are placed in your womb. It takes a few minutes." />
        </Carousel>
      </Section>
      <Section>
        <Head title="Chances with donor sperm" lead="Pregnancies within 6 cycles, not births. Yours may differ." />
        <div className="jf-grid jf-grid--swipe" tabIndex={0} role="region" aria-label="Chances with donor sperm">
          <InsightCard figure="57%" title="age 18 to 34" source="NICE NG257, from HFEA data, 1991 to 2023." />
          <InsightCard figure="47%" title="age 38 to 39" source="NICE NG257, from HFEA data, 1991 to 2023." />
          <InsightCard figure="31%" title="age 40 to 42" source="NICE NG257, from HFEA data, 1991 to 2023. Clinics may suggest IVF sooner." />
        </div>
      </Section>
      <Section><Split flip title="Using a donor?" lead="Your routes, what your child can find out, and what the NHS pays for." {...PHOTO.sunset} action={<Btn to="/guides/lgbtq-family-building">Read the donor guide</Btn>} /></Section>
      <Section><Head title="Read up before you decide" /><GuideRows ids={['lgbtq-family-building', 'ivf-cost-breakdown', 'reading-success-rates']} /></Section>
      <Sources list={IUI_SOURCES} />
    </>
  );
}
