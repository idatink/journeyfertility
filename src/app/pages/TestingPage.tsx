import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { ChevronRight, Droplet, Stethoscope } from 'lucide-react';
import { FeatureCard, ListCard, SearchPill, SegmentedChips } from '../components/ds';
import { FERTILITY_TESTS, type FertilityTest } from '../lib/tests';
import { REAL_CLINICS } from '../data/clinics';

/**
 * Fertility testing (design system 0b, testing screen). Mobile first. Every price, panel and
 * turnaround below comes from the provider's or clinic's own published page (see lib/tests.ts
 * and data/clinics.ts); anything not published is left out rather than estimated.
 */

type Mode = 'kits' | 'clinics';

const gbp = (n: number) => `£${n.toLocaleString('en-GB')}`;
const SAMPLE: Record<string, string> = { 'finger-prick': 'finger-prick', 'venous-draw': 'blood draw' };

const KITS = FERTILITY_TESTS.filter(
  (t) => t.market === 'UK' && t.price !== null && (t.collection === 'at-home' || t.collection === 'both'),
);
const CLINIC_CHECKS = REAL_CLINICS.filter((c) => c.testingFee !== null).sort(
  (a, b) => (a.testingFee ?? 0) - (b.testingFee ?? 0),
);

/** The kit with the most markers: a real, checkable reason to feature it. */
const WIDEST = [...KITS].sort((a, b) => b.biomarkers.length - a.biomarkers.length)[0] as FertilityTest | undefined;

function kitMeta(t: FertilityTest) {
  return (
    <>
      {t.turnaroundDays !== null && <>Results in {t.turnaroundDays} {t.turnaroundDays === 1 ? 'day' : 'days'} | </>}
      <span className="font-bold text-ink">{gbp(t.price!)}</span>
    </>
  );
}

export function TestingPage() {
  const [mode, setMode] = useState<Mode>('kits');
  const [q, setQ] = useState('');

  useEffect(() => {
    document.title = 'Compare fertility tests | JourneyFertility';
  }, []);

  const needle = q.trim().toLowerCase();
  const kits = useMemo(
    () =>
      KITS.filter(
        (t) =>
          !needle ||
          t.provider.toLowerCase().includes(needle) ||
          (t.productName ?? '').toLowerCase().includes(needle) ||
          t.biomarkers.some((b) => b.toLowerCase().includes(needle)) ||
          ((needle.includes('panel') || needle.includes('full')) && t.biomarkers.length > 3),
      ).sort((a, b) => (a.price ?? 0) - (b.price ?? 0)),
    [needle],
  );
  const clinics = useMemo(
    () =>
      CLINIC_CHECKS.filter(
        (c) => !needle || c.clinicName.toLowerCase().includes(needle) || c.city.toLowerCase().includes(needle),
      ),
    [needle],
  );

  return (
    <div className="max-w-2xl mx-auto lg:max-w-4xl space-y-6">
      <div>
        <h1 className="font-display text-display-sm lg:text-display text-ink mb-3 text-balance">
          Know your hormones, without the guesswork.
        </h1>
        <p className="text-lg text-muted-ink">
          Compare at-home kits and clinic checks side by side, with the true all-in price.
        </p>
      </div>

      <SearchPill
        id="testing-search"
        label="Search tests by hormone, provider or clinic"
        value={q}
        onChange={setQ}
        placeholder="AMH, FSH, full hormone panel"
      />

      <SegmentedChips<Mode>
        label="Type of test"
        value={mode}
        onChange={setMode}
        options={[
          { id: 'kits', label: 'At-home kits', count: KITS.length },
          { id: 'clinics', label: 'Clinic checks', count: CLINIC_CHECKS.length },
        ]}
      />

      {mode === 'kits' && WIDEST && !needle && (
        <FeatureCard
          label="Widest panel we list"
          title={WIDEST.productName ?? WIDEST.provider}
          tags={WIDEST.biomarkers.slice(0, 6)}
          href={WIDEST.providerUrl}
        />
      )}

      <section aria-labelledby="testing-results">
        <h2 id="testing-results" className="visually-hidden">
          {mode === 'kits' ? 'At-home kits' : 'Clinic checks'}
        </h2>
        <ul className="space-y-3">
          {mode === 'kits'
            ? kits.map((t) => (
                <li key={t.id}>
                  <ListCard
                    icon={<Droplet className="w-5 h-5" />}
                    tint="blush"
                    label={`At-home kit${t.sampleType ? ` · ${SAMPLE[t.sampleType]}` : ''} · ${t.provider}`}
                    title={t.productName ?? t.provider}
                    meta={kitMeta(t)}
                    href={t.providerUrl}
                  />
                </li>
              ))
            : clinics.map((c) => (
                <li key={c.slug}>
                  <ListCard
                    icon={<Stethoscope className="w-5 h-5" />}
                    label={`Clinic check · ${c.city}`}
                    title={c.clinicName}
                    meta={
                      <>
                        Assessment and consultation | <span className="font-bold text-ink">{gbp(c.testingFee!)}</span>
                      </>
                    }
                    href={c.priceSourceUrl ?? `/search?service=fertility_testing&clinic=${c.slug}`}
                  />
                </li>
              ))}
        </ul>
        {(mode === 'kits' ? kits : clinics).length === 0 && (
          <p className="rounded-card bg-white p-6 text-body text-muted-ink">Nothing matches &ldquo;{q}&rdquo;. Try AMH or FSH.</p>
        )}
      </section>

      <p className="text-label text-muted-ink">
        Prices are read from each provider&rsquo;s or clinic&rsquo;s own page and link straight to it. Kits are listed at the
        price the provider publishes; a clinic check may add a scan or a consultation, so ask what is included.
      </p>

      <Link
        to="/search?stage=just-checking&service=fertility_testing"
        className="inline-flex items-center gap-1.5 min-h-11 font-bold text-peach-deep hover:underline"
      >
        Filter by marker, turnaround and clinician review
        <ChevronRight className="w-4 h-4" aria-hidden="true" />
      </Link>
    </div>
  );
}
