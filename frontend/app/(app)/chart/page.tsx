'use client';

import { useMemo, useState } from 'react';
import clsx from 'clsx';
import { CalendarClock, MousePointerClick, Sparkles, X } from 'lucide-react';
import RequireChart from '@/components/RequireChart';
import Term from '@/components/Term';
import ZodiacWheel from '@/components/ZodiacWheel';
import VedicChart, { KundliLegend } from '@/components/VedicChart';
import { Card, CardTitle, ELEMENT_TEXT, PageHeader, Segmented, SignBadge, Skeleton } from '@/components/ui';
import { DignityBadge } from '@/components/AstroBits';
import { useResource } from '@/lib/data';
import { useLanguage } from '@/lib/i18n';
import {
  DIGNITY, findAspect, formatDegree, GRAHA, HOUSES, houseOf, ordinal, PLANETS, planetByName, signByName, signFromLongitude, type AspectTone,
} from '@/lib/astro';
import type { AdvancedData, BirthProfile, ChartData, PlanetInsight } from '@/lib/types';

const TONE: Record<AspectTone, { label: string; cls: string }> = {
  harmonious: { label: 'Flowing', cls: 'text-sage' },
  challenging: { label: 'Tense', cls: 'text-coral' },
  intense: { label: 'Merged', cls: 'text-accent' },
};

function useChartFacts(chart: ChartData) {
  return useMemo(() => {
    const cusps = chart.houses?.cusps ?? [];
    const planets = PLANETS.filter((p) => chart.planets[p.name]).map((p) => {
      const pos = chart.planets[p.name];
      return { info: p, pos, house: cusps.length ? houseOf(pos.longitude, cusps) : 0 };
    });
    const aspects: { a: string; b: string; name: string; tone: AspectTone; plain: string; symbol: string }[] = [];
    for (let i = 0; i < planets.length; i++) {
      for (let j = i + 1; j < planets.length; j++) {
        const pair = [planets[i].info.name, planets[j].info.name].sort().join();
        if (pair === 'Ketu,Rahu') continue; // always opposite each other
        const asp = findAspect(planets[i].pos.longitude, planets[j].pos.longitude);
        if (asp) aspects.push({ a: planets[i].info.name, b: planets[j].info.name, name: asp.name, tone: asp.tone, plain: asp.plain, symbol: asp.symbol });
      }
    }
    return { planets, aspects };
  }, [chart]);
}

function HowToRead({ view, hasHouses }: { view: View; hasHouses: boolean }) {
  const rows = view === 'wheel' ? [
    { k: 'Outer ring', v: <>The 12 <Term id="sign">zodiac signs</Term>, coloured by <Term id="element">element</Term>.</> },
    { k: 'Numbers 1–12', v: <>The 12 <Term id="house">houses</Term> — each one a part of life.</> },
    { k: 'Circles', v: <>Planets, placed where they were when you were born. Tap one.</> },
    { k: 'Centre lines', v: <><Term id="aspect">Aspects</Term>: <span className="text-sage">green flows</span>, <span className="text-coral">coral is tension</span>.</> },
    { k: 'ASC', v: <>Your <Term id="ascendant">Rising sign (lagna)</Term>, always on the left.</> },
  ] : view === 'north' ? [
    { k: 'Top diamond', v: <>The 1st house: your <Term id="ascendant">lagna</Term>. Houses run anticlockwise from there.</> },
    { k: 'Small numbers', v: <>The sign in each house (1 = Aries … 12 = Pisces).</> },
    { k: 'Letters', v: <>Planets: Su Sun, Mo Moon, Ma Mars and so on.</> },
    { k: 'Colours', v: <><span className="text-sage">Green</span> = strong, <span className="text-coral">coral</span> = uneasy (<Term id="dignity">dignity</Term>).</> },
  ] : [
    { k: 'Fixed boxes', v: <>Each box is always the same sign; Pisces is top-left, Aries next to it.</> },
    { k: 'ASC box', v: <>The highlighted box is your <Term id="ascendant">lagna</Term>; H2, H3… count houses from it.</> },
    { k: 'Letters', v: <>Planets: Su Sun, Mo Moon, Ma Mars and so on.</> },
    { k: 'Colours', v: <><span className="text-sage">Green</span> = strong, <span className="text-coral">coral</span> = uneasy (<Term id="dignity">dignity</Term>).</> },
  ];
  return (
    <div>
      <p className="mb-1 flex items-center gap-2 font-display text-xl"><MousePointerClick className="h-5 w-5 text-accent" /> How to read this chart</p>
      <p className="mb-4 text-sm text-muted">Tap any planet {view === 'wheel' ? 'on the wheel or ' : ''}below for a plain-English explanation.</p>
      <dl className="space-y-3 text-sm">
        {rows.map((r) => (
          <div key={r.k} className="flex gap-3">
            <dt className="w-28 shrink-0 font-semibold">{r.k}</dt>
            <dd className="text-muted">{r.v}</dd>
          </div>
        ))}
      </dl>
      {!hasHouses && <p className="mt-4 rounded-xl bg-coral/[0.08] p-3 text-xs text-muted">Birth time unknown: houses and the rising sign can’t be calculated, so only signs are shown.</p>}
    </div>
  );
}

function PlanetDetail({ name, chart, onClose, aspects, insight, timeUnknown }: {
  name: string; chart: ChartData; onClose: () => void; aspects: ReturnType<typeof useChartFacts>['aspects'];
  insight?: PlanetInsight; timeUnknown: boolean;
}) {
  const info = planetByName(name)!;
  const pos = chart.planets[name];
  const sign = signByName(pos.sign)!;
  const houseN = chart.houses ? houseOf(pos.longitude, chart.houses.cusps) : 0;
  const house = houseN ? HOUSES[houseN - 1] : null;
  const mine = aspects.filter((a) => a.a === name || a.b === name);
  const dig = DIGNITY[pos.dignity ?? ''];

  return (
    <div className="animate-fade-up">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className={clsx('glyph grid h-12 w-12 place-items-center rounded-xl bg-surface2 text-2xl', ELEMENT_TEXT[sign.element])}>{info.glyph}</span>
          <div>
            <p className="font-display text-2xl leading-tight">{name} in {sign.name}</p>
            <p className="text-sm text-faint">{GRAHA[name] ? `${GRAHA[name]} · ` : ''}{formatDegree(pos.degree)}{house ? ` · ${ordinal(house.n)} house` : ''}</p>
          </div>
        </div>
        <button onClick={onClose} className="btn-ghost !p-2" aria-label="Close details"><X className="h-4 w-4" /></button>
      </div>

      <p className="mt-5 rounded-xl bg-accent/[0.08] p-4 text-[15px] leading-relaxed">
        Your <strong>{info.represents.toLowerCase()}</strong> show up in a <strong>{sign.keywords[0]}, {sign.keywords[1]}</strong> way
        {house ? <>, mostly in the area of <strong>{house.area.toLowerCase()}</strong></> : null}.
        {dig && dig.label !== '—' && <> Here it is <strong>{dig.label.toLowerCase()}</strong>: {dig.plain.charAt(0).toLowerCase() + dig.plain.slice(1)}</>}
      </p>

      {insight?.insight && <p className="mt-4 text-sm leading-relaxed text-muted">{insight.insight}</p>}
      {insight?.potential && (
        <p className="mt-3 text-sm"><span className="font-semibold">Overall: </span><span className="text-muted">{insight.potential}</span></p>
      )}

      <dl className="mt-5 space-y-4 text-sm">
        <div><dt className="eyebrow mb-1">The planet · {name}</dt><dd className="text-muted">{info.plain}</dd></div>
        <div><dt className="eyebrow mb-1">The sign · {sign.name}</dt><dd className="text-muted">{sign.plain} <span className="text-faint">Ruled by {sign.ruler}.</span></dd></div>
        {house && <div><dt className="eyebrow mb-1">The house · {ordinal(house.n)}</dt><dd className="text-muted">{house.area}: {house.plain}</dd></div>}
      </dl>

      {insight?.activation_periods?.length ? (
        <div className="mt-5">
          <p className="eyebrow mb-2 flex items-center gap-1.5"><CalendarClock className="h-3.5 w-3.5" /> When this planet is most active</p>
          <ul className="space-y-1.5 text-sm">
            {insight.activation_periods.slice(0, 4).map((p) => (
              <li key={p.period + p.start} className="flex flex-wrap justify-between gap-x-3 rounded-lg bg-surface2/60 px-3 py-2">
                <span className="font-medium">{p.period}{p.status ? <span className="text-faint"> · {p.status}</span> : null}</span>
                <span className="tabular-nums text-muted">{p.start} → {p.end}</span>
              </li>
            ))}
          </ul>
          {timeUnknown && <p className="mt-1 text-xs text-faint">Estimated: birth time unknown.</p>}
        </div>
      ) : null}

      {mine.length > 0 && (
        <div className="mt-5">
          <p className="eyebrow mb-2">Links to other planets</p>
          <ul className="space-y-2">
            {mine.map((a) => {
              const other = a.a === name ? a.b : a.a;
              return (
                <li key={other + a.name} className="flex items-center gap-2 text-sm">
                  <span className={clsx('glyph w-5 text-center', TONE[a.tone].cls)}>{a.symbol}</span>
                  <span className="flex-1"><span className="font-medium">{a.name}</span> <span className="text-muted">with {other}</span></span>
                  <span className={clsx('text-xs font-semibold', TONE[a.tone].cls)}>{TONE[a.tone].label}</span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

function Yogas({ data }: { data: AdvancedData | null }) {
  if (!data) return <Skeleton className="h-40" />;
  const y = data.yogas;
  if (!y) return null;
  const items: { name: string; category: string; status?: string; basis: string; planets?: string[]; houses?: number[]; interpretation: string; modifiers_to_review?: string[]; classical_reference?: string }[] = y.items ?? [];
  return (
    <Card className="mt-5">
      <CardTitle title={<><Term id="chart-yoga">Yogas</Term> in this chart</>}
        hint="Special planet combinations. Each is a pattern to look into, not a promise — the card says why it matched and what can change it."
        action={<span className="chip whitespace-nowrap"><Sparkles className="h-3.5 w-3.5 text-accent" /> {items.length} found</span>} />
      {!y.available ? <p className="text-sm text-muted">{y.method}</p> : items.length === 0 ? (
        <p className="text-sm text-muted">No supported yoga rules matched. That doesn’t rule out combinations defined by other traditions.</p>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {items.map((it, i) => (
            <details key={`${it.name}-${i}`} className="group rounded-xl border border-line/[0.08] bg-surface2/40 p-4 open:bg-surface2/70">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-3">
                <span>
                  <span className="block font-semibold">{it.name}</span>
                  <span className="mt-0.5 block text-xs text-faint">{it.planets?.join(', ')}{it.houses?.length ? ` · houses ${it.houses.join(', ')}` : ''}</span>
                </span>
                <span className="chip shrink-0">{it.category}</span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-muted">{it.interpretation}</p>
              <p className="mt-2 text-xs text-faint"><span className="font-semibold text-muted">Why it matched:</span> {it.basis}</p>
              {it.modifiers_to_review?.length ? (
                <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-faint">{it.modifiers_to_review.map((m) => <li key={m}>{m}</li>)}</ul>
              ) : null}
              {it.classical_reference && <p className="mt-2 text-[11px] text-faint">Source: {it.classical_reference}</p>}
            </details>
          ))}
        </div>
      )}
    </Card>
  );
}

type Tab = 'planets' | 'houses' | 'aspects';
type View = 'wheel' | 'north' | 'south';

function ChartView({ chart, profile }: { chart: ChartData; profile: BirthProfile }) {
  const { t } = useLanguage();
  const [selected, setSelected] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>('planets');
  const [view, setView] = useState<View>('wheel');
  const { planets, aspects } = useChartFacts(chart);
  const { data: adv } = useResource<AdvancedData>(`/chart/advanced/${profile.id}`);
  const insights = Object.fromEntries((adv?.planet_insights ?? []).map((p) => [p.planet, p]));
  const lagna = chart.houses ? Math.floor(chart.houses.ascendant / 30) : null;
  const kundli = Object.fromEntries(Object.entries(chart.planets).map(([n, p]) => [n, { sign_index: p.sign_index ?? Math.floor(p.longitude / 30), dignity: p.dignity }]));

  return (
    <>
      <PageHeader eyebrow={t('Birth chart')} title={`${chart.profile_label}’s kundli`}
        description={<>
          Where the Sun, Moon and planets were at the moment of birth in {chart.metadata.city}. Vedic system:{' '}
          <Term id="sidereal">sidereal zodiac (Lahiri)</Term> and <Term id="whole-sign">whole-sign houses</Term>.
        </>}
        actions={<Segmented label="Chart style" value={view} onChange={setView}
          options={[{ value: 'wheel', label: 'Wheel' }, { value: 'north', label: 'North Indian' }, { value: 'south', label: 'South Indian' }]} />} />

      {profile.tob_unknown && (
        <p className="mb-5 rounded-xl border border-coral/25 bg-coral/[0.06] p-3 text-sm text-muted">
          Birth time unknown: planet signs are reliable, but the rising sign (lagna) and houses can’t be calculated.
        </p>
      )}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <Card className="flex flex-col items-center">
          {view === 'wheel'
            ? <ZodiacWheel chart={chart} selected={selected} onSelect={setSelected} className="max-w-[560px]" />
            : <div className="w-full max-w-[520px] space-y-3"><VedicChart planets={kundli} lagna={lagna} style={view} title="D1 · Rashi" selected={selected} /><KundliLegend /></div>}
          <div className="mt-4 flex flex-wrap justify-center gap-1.5" role="group" aria-label="Select a planet">
            {planets.map(({ info, pos }) => {
              const el = signByName(pos.sign)!.element;
              return (
                <button key={info.id} onClick={() => setSelected(selected === info.name ? null : info.name)} aria-pressed={selected === info.name}
                  className={clsx('flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition',
                    selected === info.name ? 'border-accent bg-accent/15 text-ink' : 'border-line/[0.1] text-muted hover:text-ink')}>
                  <span className={clsx('glyph text-sm', ELEMENT_TEXT[el])}>{info.glyph}</span>{info.name}
                </button>
              );
            })}
          </div>
        </Card>
        <Card className="lg:sticky lg:top-24 lg:self-start">
          {selected
            ? <PlanetDetail name={selected} chart={chart} aspects={aspects} insight={insights[selected]} timeUnknown={profile.tob_unknown} onClose={() => setSelected(null)} />
            : <HowToRead view={view} hasHouses={!!chart.houses} />}
        </Card>
      </div>

      <Card className="mt-5">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl">Chart details</h2>
          <Segmented label="Chart details" value={tab} onChange={setTab}
            options={[{ value: 'planets', label: 'Planets' }, { value: 'houses', label: 'Houses' }, { value: 'aspects', label: `Aspects (${aspects.length})` }]} />
        </div>

        <div className="-mx-5 overflow-x-auto sm:-mx-6">
          {tab === 'planets' && (
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="text-xs text-faint">
                <tr className="border-b border-line/[0.08]">
                  <th className="px-5 py-2 font-medium sm:px-6">Planet</th><th className="px-3 py-2 font-medium">Sign</th>
                  <th className="px-3 py-2 font-medium"><Term id="degree">Degree</Term></th><th className="px-3 py-2 font-medium"><Term id="house">House</Term></th>
                  <th className="px-3 py-2 font-medium"><Term id="dignity">Strength</Term></th><th className="px-3 py-2 font-medium">Overall</th>
                </tr>
              </thead>
              <tbody>
                {planets.map(({ info, pos, house }) => (
                  <tr key={info.id} onClick={() => { setSelected(info.name); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                    className="cursor-pointer border-b border-line/[0.05] last:border-0 hover:bg-line/[0.03]">
                    <td className="px-5 py-3 sm:px-6"><span className="glyph mr-2 text-base text-muted">{info.glyph}</span><span className="font-semibold">{info.name}</span><span className="ml-1.5 text-xs text-faint">{GRAHA[info.name]}</span></td>
                    <td className="px-3 py-3"><SignBadge sign={pos.sign} size="sm" /></td>
                    <td className="px-3 py-3 tabular-nums text-muted">{formatDegree(pos.degree)}</td>
                    <td className="px-3 py-3 text-muted">{house ? <>{ordinal(house)} · {HOUSES[house - 1]?.area}</> : '—'}</td>
                    <td className="px-3 py-3"><DignityBadge dignity={pos.dignity} /></td>
                    <td className="px-3 py-3 text-muted">{insights[info.name]?.potential ?? info.represents}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {tab === 'houses' && (!chart.houses ? <p className="px-6 py-6 text-sm text-muted">Houses need a known birth time.</p> : (
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="text-xs text-faint">
                <tr className="border-b border-line/[0.08]">
                  <th className="px-5 py-2 font-medium sm:px-6">House</th><th className="px-3 py-2 font-medium">Life area</th>
                  <th className="px-3 py-2 font-medium">Sign</th><th className="px-3 py-2 font-medium">Planets here</th>
                </tr>
              </thead>
              <tbody>
                {HOUSES.map((h) => {
                  const here = planets.filter((p) => p.house === h.n);
                  return (
                    <tr key={h.n} className="border-b border-line/[0.05] last:border-0">
                      <td className="px-5 py-3 font-semibold sm:px-6">{ordinal(h.n)}</td>
                      <td className="px-3 py-3"><span className="font-medium">{h.area}</span><span className="block text-xs text-faint">{h.plain}</span></td>
                      <td className="px-3 py-3"><SignBadge sign={signFromLongitude(chart.houses!.cusps[h.n - 1]).name} size="sm" /></td>
                      <td className="px-3 py-3 text-muted">
                        {here.length ? here.map((p) => <span key={p.info.id} className="mr-2 whitespace-nowrap"><span className="glyph">{p.info.glyph}</span> {p.info.name}</span>) : <span className="text-faint">—</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ))}

          {tab === 'aspects' && (
            aspects.length === 0 ? <p className="px-6 py-6 text-sm text-muted">No major aspects within a 5° <Term id="orb">orb</Term>.</p> : (
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="text-xs text-faint">
                  <tr className="border-b border-line/[0.08]">
                    <th className="px-5 py-2 font-medium sm:px-6">Between</th><th className="px-3 py-2 font-medium"><Term id="aspect">Aspect</Term></th>
                    <th className="px-3 py-2 font-medium">Feel</th><th className="px-3 py-2 font-medium">Meaning</th>
                  </tr>
                </thead>
                <tbody>
                  {aspects.map((a) => (
                    <tr key={a.a + a.b} className="border-b border-line/[0.05] last:border-0">
                      <td className="px-5 py-3 font-medium sm:px-6">{a.a} & {a.b}</td>
                      <td className="px-3 py-3"><span className={clsx('glyph mr-1.5', TONE[a.tone].cls)}>{a.symbol}</span>{a.name}</td>
                      <td className={clsx('px-3 py-3 text-xs font-semibold', TONE[a.tone].cls)}>{TONE[a.tone].label}</td>
                      <td className="px-3 py-3 text-muted">{a.plain}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )
          )}
        </div>
        {tab === 'aspects' && <p className="mt-3 text-xs text-faint">Aspects here use Western angles (0°, 60°, 90°, 120°, 180°) for an at-a-glance view. Classical Parashari drishti is in Expert tools.</p>}
      </Card>

      <Yogas data={adv} />
    </>
  );
}

export default function ChartPage() {
  return <RequireChart>{(chart, profile) => <ChartView chart={chart} profile={profile} />}</RequireChart>;
}
