import { Link } from '../router';
import { useMemo, useState } from 'react';
import { BIOMARKERS, type Biomarker } from '../../app/lib/tests';
import { gbp, getServiceData } from '../data/clinics';
import { PHOTO } from '../photos';
import { GuideRows, NhsSplit, TESTS, TestRow, useToggle } from '../parts';
import { Art, Carousel, Chevron, Head, InsightCard, PageTop, Pills, Section, StepCard } from '../ui';
import { ClinicResults, SearchBar } from './Treatment';

const FULL: Biomarker[] = ['AMH', 'FSH', 'LH', 'Oestradiol'];
const CLINICS = getServiceData('fertility').filter((c) => c.fromTotal !== null).length;
const panel = TESTS.find((t) => FULL.every((m) => t.biomarkers.includes(m)))!;
const amh = TESTS.find((t) => t.biomarkers.includes('AMH'))!;

export function Testing() {
  const [view, setView] = useState<'kits' | 'clinics'>('kits');
  const [text, setText] = useState('');
  const [marker, setMarker] = useState('any');
  const [within, setWithin] = useState('any');
  const [review, setReview] = useState('any');
  const [open, toggle] = useToggle(false);
  const active = [marker, within, review].filter((v) => v !== 'any').length;
  const kits = useMemo(() => {
    const words = text.toLowerCase().split(/[\s,]+/).filter(Boolean);
    return TESTS.filter(
      (t) =>
        words.every((w) => `${t.provider} ${t.productName} ${t.biomarkers.join(' ')} ${t.sampleType ?? ''}`.toLowerCase().includes(w)) &&
        (marker === 'any' || t.biomarkers.includes(marker as Biomarker)) &&
        // A missing detail is a gap in our data, so it never hides a test.
        (within === 'any' || t.turnaroundDays === null || t.turnaroundDays <= +within) &&
        (review === 'any' || t.clinicianReview !== false),
    );
  }, [text, marker, within, review]);
  const showPanel = () => { setView('kits'); setText(panel.provider); };
  const pills = <Pills label="Where to test" value={view} onChange={setView} options={[{ id: 'kits', label: 'At-home kits', count: TESTS.length }, { id: 'clinics', label: 'Clinic checks', count: CLINICS }]} />;

  return (
    <>
      <PageTop title="Know your hormones, without the guesswork." lead="Compare at-home kits and clinic checks side by side." {...PHOTO.light} />
      {view === 'kits' ? (
        <div className="finder">
          <SearchBar value={text} onChange={setText} label="Search tests by hormone or provider" placeholder="AMH, FSH or provider" filters={{ open, toggle, active }} />
          {open && (
            <div className="filters">
              <label className="action">Must include<select value={marker} onChange={(e) => setMarker(e.target.value)}><option value="any">Any hormone</option>{BIOMARKERS.map((b) => <option key={b}>{b}</option>)}</select></label>
              <label className="action">Results<select value={within} onChange={(e) => setWithin(e.target.value)}><option value="any">Any time</option><option value="3">Within 3 days</option><option value="7">Within 7 days</option></select></label>
              <label className="action">Clinician review<select value={review} onChange={(e) => setReview(e.target.value)}><option value="any">Doesn’t matter</option><option value="yes">Yes, please</option></select></label>
            </div>
          )}
          {pills}
          <p className="sr" role="status">{kits.length} tests found</p>
          <div className="results results--feature">
            <button type="button" className="jf-feature" onClick={showPanel}>
              <Art name="cycle" />
              <span className="jf-feature__body"><span>
                <span className="app-meta">Lowest-priced full check</span>
                <span className="app-card-title">Fertility hormone check, £{panel.price}</span>
                <span className="jf-chips">{FULL.map((m) => <span key={m} className="jf-chip app-chip">{m}</span>)}</span>
              </span><Chevron /></span>
            </button>
            <div className="rows">
              {kits.map((t) => <TestRow key={t.id} test={t} />)}
              {kits.length === 0 && <p className="empty body">No tests match. Try one hormone, like AMH.</p>}
            </div>
          </div>
        </div>
      ) : (
        <><div className="finder finder--pills">{pills}</div><ClinicResults service="fertility" /></>
      )}
      <p className="small jf-quiet fine">Trying for a baby now? <Link to="/trying">See your GP first</Link>. NICE says AMH shouldn’t be used to predict getting pregnant naturally. A test result is not a diagnosis. Talk anything unexpected through with a clinician.</p>
      <Section>
        <Head title="Test once, then track for pennies" lead="You don’t need a new hormone panel every month." />
        <div className="jf-grid jf-grid--swipe" tabIndex={0} role="region" aria-label="What tracking costs">
          <InsightCard figure={gbp(amh.price!)} title="once, for an AMH baseline" source="Lowest AMH kit listed here. Your egg reserve changes over years, not weeks." />
          <InsightCard figure="£8 to £15" title="a month, for ovulation strips" source="Typical shop price. They show when you’re likely to ovulate." />
          <InsightCard figure="£0" title="for a cycle app and body signs" source="Temperature and cervical mucus also show your fertile days." />
        </div>
      </Section>
      <Section><NhsSplit service="fertility" /></Section>
      <Section>
        <Carousel wide title="What a check tells you" lead="Where you stand now. Not whether you can have a baby.">
          <StepCard n={1} of={3} art="pulse" title="A blood test" body="Measures hormones such as AMH, a marker of how many eggs you have left." />
          <StepCard n={2} of={3} art="many" title="A scan" body="At a clinic, an ultrasound counts small resting follicles. Home kits can’t do this." />
          <StepCard n={3} of={3} art="trio" title="Your results, explained" body="Together they estimate your egg reserve. They say little about egg quality." />
        </Carousel>
      </Section>
      <Section><Head title="Read up before you test" /><GuideRows ids={['understanding-amh-fsh-afc', 'home-tests-vs-clinic', 'when-to-get-checked']} /></Section>
    </>
  );
}
