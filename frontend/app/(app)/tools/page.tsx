'use client';

import { Suspense, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import clsx from 'clsx';
import { Printer } from 'lucide-react';
import RequireChart from '@/components/RequireChart';
import VedicChart, { KundliLegend, type ChartStyle } from '@/components/VedicChart';
import { Card, PageHeader, Segmented, Skeleton } from '@/components/ui';
import { useResource } from '@/lib/data';
import { useLanguage } from '@/lib/i18n';
import type { AdvancedData, BirthProfile } from '@/lib/types';

/* eslint-disable @typescript-eslint/no-explicit-any */

interface Tool { id: string; name: string; plain: string; group: string }

const TOOLS: Tool[] = [
  { id: 'lagna-chandra', group: 'Charts', name: 'Lagna & Chandra charts', plain: 'Your chart counted from the rising sign, and again from the Moon.' },
  { id: 'chalit', group: 'Charts', name: 'Chalit table & chart', plain: 'Houses by exact cusp degrees; a planet near a border can shift house.' },
  { id: 'shodashvarga', group: 'Charts', name: 'Shodashvarga (16 charts)', plain: 'All 16 divisional charts, one life area each.' },
  { id: 'western', group: 'Charts', name: 'Western system', plain: 'The tropical zodiac with Placidus houses, as used in Western astrology.' },
  { id: 'lal-kitab', group: 'Charts', name: 'Lal Kitab chart', plain: 'The Lal Kitab layout: fixed houses with Aries as the 1st.' },
  { id: 'sarvatobhadra', group: 'Charts', name: 'Sarvatobhadra chakra', plain: 'A 9×9 grid of stars, letters and signs used for timing; printable.' },
  { id: 'ashtakavarga', group: 'Strength', name: 'Ashtakavarga table', plain: 'Points (bindus) each planet gives every sign. More points = easier results there.' },
  { id: 'prastara', group: 'Strength', name: 'Prastharashtakavarga', plain: 'The same points, broken down by who contributes each one.' },
  { id: 'bala', group: 'Strength', name: 'Shadbala & Bhavbala', plain: 'Components of planetary and house strength.' },
  { id: 'friendship', group: 'Strength', name: 'Planet friendship table', plain: 'Which planets get on with which: natural and temporary friendships.' },
  { id: 'bhava-aspects', group: 'Aspects', name: 'Aspects on bhava madhya', plain: 'Which planets look at the centre of each house.' },
  { id: 'kp', group: 'Aspects', name: 'KP cusps & aspects', plain: 'Krishnamurti Paddhati cusps with star- and sub-lords.' },
  { id: 'vimshottari', group: 'Timing', name: 'Vimshottari dasha', plain: 'The 120-year planetary period system.' },
  { id: 'yogini', group: 'Timing', name: 'Yogini dasha', plain: 'A 36-year cycle of eight yoginis.' },
  { id: 'char', group: 'Timing', name: 'Char dasha', plain: 'Jaimini’s sign-based periods.' },
  { id: 'transit', group: 'Timing', name: 'Transit today', plain: 'Today’s sidereal positions and their aspects to your birth planets.' },
  { id: 'doshas', group: 'Checks', name: 'Dosha & Sade Sati checks', plain: 'Mangal dosha, Kaal Sarpa and Sade Sati screening.' },
  { id: 'quick', group: 'Checks', name: 'Quick facts', plain: 'Sun, Moon, Ascendant and Nakshatra at a glance.' },
];

function Table({ headers, rows }: { headers: string[]; rows: React.ReactNode[][] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-line/[0.08]">
      <table className="w-full min-w-max text-left text-sm">
        <thead className="bg-surface2/70 text-xs text-faint">
          <tr>{headers.map((h) => <th key={h} className="whitespace-nowrap px-3 py-2 font-medium">{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-t border-line/[0.05]">
              {r.map((v, j) => <td key={j} className={clsx('px-3 py-2', j === 0 ? 'font-medium' : 'text-muted')}>{v}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const Note = ({ children }: { children: React.ReactNode }) => <p className="mb-3 text-sm text-muted">{children}</p>;
const Method = ({ children }: { children: React.ReactNode }) => children ? <p className="mt-3 text-xs leading-relaxed text-faint">{children}</p> : null;
const NeedsTime = ({ what = 'This tool' }: { what?: string }) => <p className="rounded-xl bg-coral/[0.07] p-4 text-sm text-muted">{what} needs a known birth time.</p>;

function ToolBody({ id, data }: { id: string; data: AdvancedData }) {
  const [mode, setMode] = useState<'lagna' | 'chandra'>('lagna');
  const [style, setStyle] = useState<ChartStyle>('north');
  const [bav, setBav] = useState('Sun');
  const transitRows = useMemo(() => Object.entries(data.transits?.positions ?? {}).map(([p, v]: [string, any]) =>
    [p, v.sign, `${v.degree.toFixed(2)}°`, v.retrograde ? 'Retrograde' : 'Direct']), [data]);

  switch (id) {
    case 'lagna-chandra': {
      const chart = mode === 'lagna' ? data.lagna_chart : data.chandra_chart;
      const planets = Object.fromEntries((chart?.planets ?? []).map((p: any) => [p.planet, p]));
      return (
        <>
          <div className="mb-4 flex flex-wrap justify-between gap-2">
            <Segmented label="Reference" value={mode} onChange={setMode} options={[{ value: 'lagna', label: 'From lagna' }, { value: 'chandra', label: 'From Moon' }]} />
            <Segmented label="Chart style" value={style} onChange={setStyle} options={[{ value: 'north', label: 'North' }, { value: 'south', label: 'South' }]} />
          </div>
          {chart?.reference_sign_index == null ? <NeedsTime what="The lagna chart" /> : (
            <div className="mx-auto max-w-[440px] space-y-3">
              <VedicChart planets={planets} lagna={chart.reference_sign_index} style={style} title={mode === 'lagna' ? 'Lagna chart' : 'Chandra chart'} />
              <KundliLegend />
            </div>
          )}
        </>
      );
    }
    case 'chalit':
      return data.chalit ? (
        <>
          <Note>{data.chalit.system}. House assignment changes by cusp; planetary sign longitudes stay the same.</Note>
          <div className="mx-auto mb-5 grid max-w-2xl grid-cols-3 gap-2 sm:grid-cols-4">
            {data.chalit.houses.map((h: any) => (
              <div key={h.house} className="rounded-xl border border-line/[0.08] bg-surface2/50 p-3 text-center">
                <p className="eyebrow">Bhava {h.house}</p>
                <p className="mt-1 text-sm font-semibold">{h.planets.join(' · ') || '—'}</p>
              </div>
            ))}
          </div>
          <Table headers={['Bhava', 'Start cusp', 'Madhya', 'End cusp', 'Planets']}
            rows={data.chalit.houses.map((h: any) => [h.house, `${h.start_cusp.toFixed(2)}°`, `${h.madhya.toFixed(2)}°`, `${h.end_cusp.toFixed(2)}°`, h.planets.join(', ') || '—'])} />
        </>
      ) : <NeedsTime what="Bhava cusps" />;
    case 'prastara': {
      const row = data.ashtakavarga?.rows?.[bav];
      return data.ashtakavarga ? (
        <>
          <div className="mb-3 flex items-center gap-3">
            <label htmlFor="bav" className="text-sm font-medium">Planet</label>
            <select id="bav" value={bav} onChange={(e) => setBav(e.target.value)} className="field !w-auto">
              {Object.keys(data.ashtakavarga.rows).map((p) => <option key={p}>{p}</option>)}
            </select>
          </div>
          <Note>Each cell is a 0/1 point (bindu) given by that contributor for that sign.</Note>
          <Table headers={['Sign', ...(row?.prastara ?? []).map((x: any) => x.contributor), 'Total']}
            rows={data.ashtakavarga.signs.map((sign: string, i: number) => [sign, ...(row?.prastara ?? []).map((x: any) => x.bindus[i]), <b key="t" className="text-ink">{row?.bindus[i]}</b>])} />
        </>
      ) : <NeedsTime what="The lagna contribution" />;
    }
    case 'ashtakavarga':
      return data.ashtakavarga ? (
        <>
          <Note>Signs with <strong className="text-ink">28+ points</strong> in the Sarva row are traditionally easier for transits; below 25 needs more effort.</Note>
          <Table headers={['Planet', ...data.ashtakavarga.signs, 'Total']}
            rows={[...Object.entries(data.ashtakavarga.rows).map(([p, r]: [string, any]) => [p, ...r.bindus, r.total]),
              ['Sarva', ...data.ashtakavarga.sarva.map((v: number, i: number) => <b key={i} className={v >= 28 ? 'text-sage' : v < 25 ? 'text-coral' : 'text-ink'}>{v}</b>), data.ashtakavarga.total]]} />
          <Method>{data.ashtakavarga.method} Checksum {data.ashtakavarga.total} / {data.ashtakavarga.expected_total}.</Method>
        </>
      ) : <NeedsTime what="The lagna bindu" />;
    case 'bhava-aspects':
      return data.bhava_aspects ? (
        <>
          <Note>Sign-based Parashari aspects (drishti) on each house centre (Sripati bhava madhya).</Note>
          <Table headers={['House', 'Aspecting planet', 'Aspect', 'Separation']} rows={data.bhava_aspects.map((a: any) => [a.house, a.planet, a.aspect_label, `${a.separation_degrees}°`])} />
        </>
      ) : <NeedsTime what="Bhava madhya" />;
    case 'kp':
      return data.kp ? (
        <>
          <Note>KP (Krishnamurti) cusps with star- and sub-lords, plus which planets aspect each cusp.</Note>
          <Table headers={['Cusp', 'Sign', 'Degree', 'Star lord', 'Sub lord', 'Aspected by']}
            rows={data.kp.cusps.map((c: any) => [c.house, c.sign, `${c.degree.toFixed(2)}°`, c.star_lord, c.sub_lord,
              (data.kp.aspects_on_cusps ?? []).filter((a: any) => a.house === c.house).map((a: any) => a.planet).join(', ') || '—'])} />
        </>
      ) : <NeedsTime what="KP cusps" />;
    case 'shodashvarga':
      return (
        <div className="space-y-3">
          <Note>All 16 Parashari divisional charts have their own page, with a plain explanation of each.</Note>
          <Link href="/life-areas" className="btn-primary">Open Life areas</Link>
        </div>
      );
    case 'friendship':
      return (
        <>
          <Note>Natural and temporary relationships combined into a five-fold label (N = natural, T = temporary).</Note>
          <Table headers={['Planet', ...data.friendship.planets]}
            rows={data.friendship.matrix.map((r: any) => [r.planet, ...r.relations.map((v: any) => v ? `${v.compound} (N:${v.natural}/T:${v.temporary})` : '—')])} />
        </>
      );
    case 'vimshottari': {
      const cur = data.vimshottari?.current;
      return (
        <>
          <Note>Birth nakshatra: {data.vimshottari?.birth_nakshatra?.name} · current Mahadasha: <strong className="text-ink">{cur?.lord ?? '—'}</strong>. A friendlier view is on <Link href="/periods" className="font-semibold text-accent">Life chapters</Link>.</Note>
          <Table headers={['Mahadasha', 'Start', 'End', 'Years']} rows={(data.vimshottari?.periods ?? []).map((p) => [p.lord, p.start, p.end, p.years ?? '—'])} />
          {cur?.antardashas?.length ? (
            <div className="mt-4"><p className="mb-2 font-semibold">Antardashas in the current Mahadasha</p>
              <Table headers={['Antardasha', 'Start', 'End']} rows={cur.antardashas.map((a) => [a.lord, a.start, a.end])} /></div>
          ) : null}
          <Method>{data.vimshottari?.method}</Method>
        </>
      );
    }
    case 'bala':
      return (
        <>
          <p className="mb-3 rounded-xl border border-accent/25 bg-accent/[0.06] p-3 text-sm text-muted">{data.bala.status}</p>
          <Table headers={['Planet', 'Uchcha', 'Dig', 'Naisargika']}
            rows={data.bala.planetary.map((p: any) => [p.planet, `${p.uchcha_bala} virupas`, p.dig_bala == null ? '—' : `${p.dig_bala} virupas`, `${p.naisargika_bala} virupas`])} />
          <p className="mb-2 mt-5 font-semibold">House occupancy</p>
          <Table headers={['Bhava', 'Madhya', 'Occupants', 'Count']} rows={data.bala.bhava.map((b: any) => [b.house, `${b.madhya}°`, b.occupants.join(', ') || '—', b.occupant_count])} />
          <Method>{data.bala.method}</Method>
        </>
      );
    case 'char':
      return data.char_dasha ? (
        <>
          <Note>Current sign period: <strong className="text-ink">{data.char_dasha.current?.sign ?? '—'}</strong> {data.char_dasha.current?.lord ? `(${data.char_dasha.current.lord})` : ''}</Note>
          <Table headers={['Sign', 'Lord', 'Start', 'End', 'Years']} rows={data.char_dasha.periods.map((p: any) => [p.sign, p.lord, p.start, p.end, p.years])} />
          <Method>{data.char_dasha.method}</Method>
        </>
      ) : <NeedsTime what="Char dasha" />;
    case 'yogini':
      return (
        <>
          <Note>Birth nakshatra: {data.yogini?.birth_nakshatra?.name} · current: <strong className="text-ink">{data.yogini?.current?.yogini ?? '—'}</strong></Note>
          <Table headers={['Yogini', 'Planet', 'Start', 'End', 'Years']} rows={data.yogini.periods.map((p: any) => [p.yogini, p.lord, p.start, p.end, p.years])} />
          <Method>{data.yogini.method}</Method>
        </>
      );
    case 'western':
      return (
        <>
          <Note>{data.western.method} Shown separately from the Vedic charts — expect signs to be about one sign later.</Note>
          <Table headers={['Planet', 'Tropical sign', 'Degree', 'Motion']}
            rows={Object.entries(data.western.planets).map(([p, v]: [string, any]) => [p, v.sign, `${v.degree.toFixed(2)}°`, v.speed < 0 ? 'Retrograde' : 'Direct'])} />
          {data.western.houses?.length ? <div className="mt-4"><Table headers={['House cusp', 'Tropical longitude']} rows={data.western.houses.map((h: any) => [h.house, `${h.cusp.toFixed(2)}°`])} /></div> : null}
        </>
      );
    case 'sarvatobhadra':
      return (
        <>
          <div id="sbc-print-target">
            <Note>Moon’s birth nakshatra: {data.sarvatobhadra.birth_nakshatra.name}. ★ marks the birth star.</Note>
            <div className="mx-auto grid max-w-2xl grid-cols-9 overflow-hidden rounded-xl border border-line/[0.15]">
              {data.sarvatobhadra.grid.flat().map((cell: string, i: number) => (
                <div key={i} className={clsx('flex aspect-square items-center justify-center border border-line/[0.08] p-0.5 text-center text-[9px] leading-tight sm:text-[10px]',
                  cell.startsWith('★') ? 'bg-accent font-bold text-accent-ink' : 'text-muted')}>{cell}</div>
              ))}
            </div>
            <Method>{data.sarvatobhadra.method}</Method>
          </div>
          <button type="button" onClick={() => window.print()} className="btn-ghost mt-4 print:hidden"><Printer className="h-4 w-4" /> Print this chart</button>
        </>
      );
    case 'transit':
      return (
        <>
          <Note>Current sidereal positions and close aspects to your birth planets. A friendlier view is on <Link href="/sky" className="font-semibold text-accent">Sky right now</Link>.</Note>
          <Table headers={['Planet', 'Sign', 'Degree', 'Motion']} rows={transitRows} />
          <p className="mb-2 mt-5 font-semibold">Transit → birth-chart aspects</p>
          <Table headers={['Transiting', 'Aspect', 'Birth planet', 'Separation']}
            rows={data.transits.aspects.map((a: any) => [a.transiting, a.aspect, a.natal, `${a.separation ?? a.orb}°`])} />
        </>
      );
    case 'doshas': {
      const c = data.doshas;
      if (!c) return <p className="text-sm text-muted">Dosha checks aren’t available for this chart.</p>;
      const items = [
        { title: 'Mangal dosha', on: Object.values(c.mangal_dosha.present_by_reference).some(Boolean),
          status: Object.values(c.mangal_dosha.present_by_reference).some(Boolean) ? 'Flagged by at least one reference' : 'Not flagged',
          detail: `Mars counted from — Lagna: ${c.mangal_dosha.mars_houses.Lagna ?? 'needs birth time'}, Moon: ${c.mangal_dosha.mars_houses.Moon}, Venus: ${c.mangal_dosha.mars_houses.Venus}. Houses that trigger it: ${c.mangal_dosha.trigger_houses.join(', ')}.`,
          method: c.mangal_dosha.method },
        { title: 'Kaal Sarpa', on: c.kaal_sarpa.present_by_strict_half_chart_rule,
          status: c.kaal_sarpa.present_by_strict_half_chart_rule ? 'Strict rule met' : 'Strict rule not met',
          detail: 'Are all seven classical planets on one side of the Rahu–Ketu axis?', method: c.kaal_sarpa.method },
        { title: 'Sade Sati', on: c.sade_sati.active,
          status: c.sade_sati.active ? `Active · ${c.sade_sati.phase}` : 'Not active',
          detail: `Your Moon: ${c.sade_sati.natal_moon_sign}; Saturn today: ${c.sade_sati.transit_saturn_sign}.`, method: c.sade_sati.method },
      ];
      return (
        <div className="grid gap-4 lg:grid-cols-3">
          {items.map((it) => (
            <article key={it.title} className={clsx('rounded-2xl border p-4', it.on ? 'border-coral/30 bg-coral/[0.05]' : 'border-sage/25 bg-sage/[0.05]')}>
              <h3 className="font-display text-lg">{it.title}</h3>
              <p className={clsx('mt-1 text-sm font-semibold', it.on ? 'text-coral' : 'text-sage')}>{it.status}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted">{it.detail}</p>
              <p className="mt-3 border-t border-line/[0.08] pt-3 text-xs leading-relaxed text-faint">{it.method}</p>
            </article>
          ))}
          <p className="text-xs text-faint lg:col-span-3">Doshas are screening rules. Traditions list many cancellations; a flag here is a reason to look closer, not a verdict.</p>
        </div>
      );
    }
    case 'quick': {
      const planets = data.lagna_chart?.planets ?? [];
      const sun = planets.find((p: any) => p.planet === 'Sun');
      const moon = planets.find((p: any) => p.planet === 'Moon');
      const nak = data.vimshottari?.birth_nakshatra;
      return (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[['Sun sign', sun?.sign ?? '—', 'Sidereal (Lahiri)'], ['Moon sign', moon?.sign ?? '—', 'Sidereal (Lahiri)'],
              ['Ascendant', data.lagna_chart?.reference_sign ?? 'Needs birth time', 'Whole-sign chart'], ['Nakshatra', nak?.name ?? '—', nak?.pada ? `Pada ${nak.pada}` : 'From the Moon']]
              .map(([l, v, n]) => (
                <div key={l} className="rounded-xl border border-line/[0.08] bg-surface2/50 p-4">
                  <p className="eyebrow">{l}</p><p className="mt-1 font-display text-2xl">{v}</p><p className="text-xs text-faint">{n}</p>
                </div>
              ))}
          </div>
          <p className="mt-4 text-sm text-muted">Looking for name and life-path numbers? They’re on the <Link href="/numerology" className="font-semibold text-accent">Numerology</Link> page.</p>
        </>
      );
    }
    case 'lal-kitab':
      return data.lal_kitab.houses.length ? (
        <><Note>{data.lal_kitab.method}</Note>
          <Table headers={['Lal Kitab house', 'Sign', 'Planets']} rows={data.lal_kitab.houses.map((h: any) => [h.house, h.sign, h.planets.join(', ') || '—'])} /></>
      ) : <p className="text-sm text-muted">{data.lal_kitab.notice}</p>;
    default:
      return null;
  }
}

function Tools({ profile }: { profile: BirthProfile }) {
  const { t } = useLanguage();
  const params = useSearchParams();
  const router = useRouter();
  const path = usePathname();
  const id = TOOLS.some((x) => x.id === params.get('t')) ? params.get('t')! : TOOLS[0].id;
  const tool = TOOLS.find((x) => x.id === id)!;
  const { data, error } = useResource<AdvancedData>(`/chart/advanced/${profile.id}`);
  const groups = [...new Set(TOOLS.map((x) => x.group))];

  return (
    <>
      <PageHeader eyebrow={t('Expert tools')} title="Classical tables & charts"
        description="For when you want the details an astrologer would look at. Every result shows the method used to calculate it." />
      <div className="grid gap-5 lg:grid-cols-[260px_minmax(0,1fr)]">
        <nav aria-label="Tools" className="card p-3 lg:sticky lg:top-24 lg:self-start">
          {groups.map((g) => (
            <div key={g} className="mb-3 last:mb-0">
              <p className="eyebrow mb-1 px-2">{g}</p>
              <div className="flex flex-wrap gap-1 lg:block">
                {TOOLS.filter((x) => x.group === g).map((x) => (
                  <button key={x.id} onClick={() => router.replace(`${path}?t=${x.id}`, { scroll: false })} aria-current={x.id === id ? 'page' : undefined}
                    className={clsx('rounded-lg px-2.5 py-1.5 text-left text-sm transition lg:block lg:w-full',
                      x.id === id ? 'bg-accent/[0.12] font-semibold text-ink' : 'text-muted hover:bg-line/[0.05] hover:text-ink')}>
                    {x.name}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </nav>
        <Card className="min-w-0">
          <h2 className="font-display text-2xl">{tool.name}</h2>
          <p className="mb-5 mt-1 text-sm text-muted">{tool.plain}</p>
          {error && <p className="text-sm text-coral">{error}</p>}
          {!data && !error && <Skeleton className="h-72" />}
          {data && <ToolBody key={id} id={id} data={data} />}
          {data?.method?.unknown_time && <p className="mt-4 rounded-xl bg-coral/[0.07] p-3 text-xs text-muted">{data.method.unknown_time}</p>}
        </Card>
      </div>
    </>
  );
}

export default function ToolsPage() {
  return (
    <RequireChart>
      {(_c, profile) => <Suspense fallback={<Skeleton className="h-96" />}><Tools profile={profile} /></Suspense>}
    </RequireChart>
  );
}
