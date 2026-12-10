'use client';

import { useState } from 'react';
import clsx from 'clsx';
import RequireChart from '@/components/RequireChart';
import Term from '@/components/Term';
import { Card, CardTitle, PageHeader, Segmented, Skeleton } from '@/components/ui';
import { useResource } from '@/lib/data';
import { useLanguage } from '@/lib/i18n';
import { useClientNow } from '@/lib/useClientNow';
import { planetByName } from '@/lib/astro';
import type { AdvancedData, BirthProfile, DashaPeriod } from '@/lib/types';

// A colour per planet so the timeline reads at a glance.
const PLANET_BG: Record<string, string> = {
  Sun: 'bg-accent', Moon: 'bg-sky', Mars: 'bg-coral', Mercury: 'bg-sage', Jupiter: 'bg-earth', Venus: 'bg-rose',
  Saturn: 'bg-lavender', Rahu: 'bg-water', Ketu: 'bg-air',
};

const THEMES: Record<string, string> = {
  Sun: 'Confidence, recognition, father figures and leadership come into focus.',
  Moon: 'Emotions, home, mother and public life take the lead; moods matter more.',
  Mars: 'Energy, courage, property and competition. A time to act — and to manage temper.',
  Mercury: 'Learning, trade, writing and communication. Skills and networks grow.',
  Jupiter: 'Growth, wisdom, teachers, children and good fortune. Often an expansive time.',
  Venus: 'Love, comfort, art, vehicles and pleasures. Relationships and finances are highlighted.',
  Saturn: 'Hard work, patience and responsibility. Slow progress that lasts.',
  Rahu: 'Ambition, foreign links, technology and sudden change. Big desires, some restlessness.',
  Ketu: 'Letting go, spirituality and research. Less interest in material things.',
};

const years = (a: string, b: string) => (new Date(b).getTime() - new Date(a).getTime()) / (365.25 * 864e5);
const fmt = (d: string) => new Date(d).toLocaleDateString(undefined, { month: 'short', year: 'numeric' });

function Timeline({ periods, today }: { periods: DashaPeriod[]; today: string | null }) {
  const start = periods[0]?.start, end = periods[periods.length - 1]?.end;
  if (!start || !end) return null;
  const total = years(start, end);
  const nowPct = today ? Math.min(Math.max(years(start, today) / total, 0), 1) * 100 : null;
  return (
    <div className="relative pt-7">
      <div className="flex h-10 overflow-hidden rounded-xl">
        {periods.map((p) => (
          <div key={p.start} title={`${p.lord}: ${fmt(p.start)} – ${fmt(p.end)}`}
            className={clsx('flex items-center justify-center border-r border-bg/60 text-[11px] font-bold text-bg', PLANET_BG[p.lord] ?? 'bg-line/30')}
            style={{ width: `${(years(p.start, p.end) / total) * 100}%` }}>
            <span className="truncate px-1">{years(p.start, p.end) > 4 ? p.lord : p.lord.slice(0, 2)}</span>
          </div>
        ))}
      </div>
      {nowPct !== null && (
        <div className="absolute bottom-[-6px] top-0 flex -translate-x-1/2 flex-col items-center" style={{ left: `${nowPct}%` }}>
          <span className="rounded-md bg-ink px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-bg">Now</span>
          <span className="w-0.5 flex-1 bg-ink" />
        </div>
      )}
      <div className="mt-2 flex justify-between text-[11px] text-faint"><span>Birth · {start.slice(0, 4)}</span><span>{end.slice(0, 4)}</span></div>
    </div>
  );
}

function Periods({ profile }: { profile: BirthProfile }) {
  const { t } = useLanguage();
  const now = useClientNow();
  const today = now ? now.toISOString().slice(0, 10) : null;
  const [system, setSystem] = useState<'vimshottari' | 'yogini' | 'char'>('vimshottari');
  const { data, error } = useResource<AdvancedData>(`/chart/advanced/${profile.id}`);
  const v = data?.vimshottari;
  const cur = v?.current;
  const p = planetByName(cur?.lord);

  return (
    <>
      <PageHeader eyebrow={t('Life chapters')} title="Which planet is running this chapter of your life?"
        description={<>
          Vedic astrology divides life into planetary periods called <Term id="dasha">dashas</Term>. Each one lasts years and colours
          what feels important. It starts from the Moon’s <Term id="nakshatra">nakshatra</Term> at birth.
        </>} />

      {error && <Card><p className="text-sm text-coral">{error}</p></Card>}
      {!data && !error && <Skeleton className="h-80" />}

      {v && cur && (
        <>
          <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr]">
            <Card className="relative overflow-hidden">
              <div aria-hidden className={clsx('absolute -right-16 -top-16 h-56 w-56 rounded-full opacity-20 blur-3xl', PLANET_BG[cur.lord])} />
              <p className="eyebrow">Your current major period (Mahadasha)</p>
              <div className="mt-2 flex items-center gap-4">
                <span className="glyph grid h-16 w-16 place-items-center rounded-2xl bg-surface2 text-4xl">{p?.glyph}</span>
                <div>
                  <p className="font-display text-4xl leading-none">{cur.lord}</p>
                  <p className="mt-1 text-sm text-faint">{fmt(cur.start)} – {fmt(cur.end)} · {cur.years ?? Math.round(years(cur.start, cur.end))} years</p>
                </div>
              </div>
              <p className="mt-5 text-[15px] leading-relaxed">{THEMES[cur.lord]}</p>
              <p className="mt-3 text-sm text-muted">{p?.plain}</p>
              {v.birth_nakshatra && (
                <p className="mt-4 text-xs text-faint">
                  Birth nakshatra: {v.birth_nakshatra.name}{v.birth_nakshatra.pada ? `, pada ${v.birth_nakshatra.pada}` : ''} (ruled by {v.birth_nakshatra.lord}).
                </p>
              )}
            </Card>

            <Card>
              <CardTitle title="Sub-periods (Antardasha)" hint={`The smaller chapters inside ${cur.lord}. Each adds its own flavour.`} />
              <ul className="space-y-1.5">
                {(cur.antardashas ?? []).map((a) => {
                  const state = today ? (a.end <= today ? 'past' : a.start <= today ? 'now' : 'next') : 'next';
                  return (
                    <li key={a.start} className={clsx('flex items-center gap-3 rounded-xl px-3 py-2 text-sm',
                      state === 'now' ? 'bg-accent/[0.1] ring-1 ring-accent/30' : 'bg-surface2/50', state === 'past' && 'opacity-45')}>
                      <span className={clsx('h-2.5 w-2.5 rounded-full', PLANET_BG[a.lord])} />
                      <span className="w-20 font-semibold">{a.lord}</span>
                      <span className="flex-1 tabular-nums text-muted">{fmt(a.start)} – {fmt(a.end)}</span>
                      {state === 'now' && <span className="text-[10px] font-bold uppercase text-accent">Now</span>}
                    </li>
                  );
                })}
              </ul>
            </Card>
          </div>

          <Card className="mt-5">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-xl">Your whole timeline</h2>
              <Segmented label="Dasha system" value={system} onChange={setSystem}
                options={[{ value: 'vimshottari', label: 'Vimshottari' }, { value: 'yogini', label: 'Yogini' }, { value: 'char', label: 'Char' }]} />
            </div>
            {system === 'vimshottari' && (
              <>
                <p className="text-sm text-muted">The most widely used system: a 120-year cycle of nine planets.</p>
                <Timeline periods={v.periods} today={today} />
                <div className="-mx-5 mt-5 overflow-x-auto sm:-mx-6">
                  <table className="w-full min-w-[560px] text-left text-sm">
                    <thead className="text-xs text-faint"><tr className="border-b border-line/[0.08]">
                      <th className="px-5 py-2 font-medium sm:px-6">Planet</th><th className="px-3 py-2 font-medium">From</th><th className="px-3 py-2 font-medium">To</th><th className="px-3 py-2 font-medium">What it tends to bring</th>
                    </tr></thead>
                    <tbody>
                      {v.periods.map((x) => {
                        const isNow = today && x.start <= today && today < x.end;
                        return (
                          <tr key={x.start} className={clsx('border-b border-line/[0.05] last:border-0', isNow && 'bg-accent/[0.06]')}>
                            <td className="px-5 py-3 font-semibold sm:px-6"><span className={clsx('mr-2 inline-block h-2.5 w-2.5 rounded-full', PLANET_BG[x.lord])} />{x.lord}{isNow && <span className="ml-2 text-[10px] font-bold uppercase text-accent">Now</span>}</td>
                            <td className="px-3 py-3 tabular-nums text-muted">{fmt(x.start)}</td>
                            <td className="px-3 py-3 tabular-nums text-muted">{fmt(x.end)}</td>
                            <td className="px-3 py-3 text-muted">{THEMES[x.lord]}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                {v.method && <p className="mt-3 text-xs text-faint">{v.method}</p>}
              </>
            )}
            {system === 'yogini' && data?.yogini && (
              <>
                <p className="text-sm text-muted">A shorter 36-year cycle of eight “yoginis”, each linked to a planet. Current: <strong className="text-ink">{data.yogini.current?.yogini ?? '—'}</strong>.</p>
                <Timeline periods={data.yogini.periods} today={today} />
                <ul className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {data.yogini.periods.map((x: DashaPeriod & { yogini: string }) => (
                    <li key={x.start} className="flex items-center gap-2 rounded-xl bg-surface2/50 px-3 py-2 text-sm">
                      <span className={clsx('h-2.5 w-2.5 rounded-full', PLANET_BG[x.lord])} />
                      <span className="font-semibold">{x.yogini}</span><span className="text-faint">· {x.lord}</span>
                      <span className="ml-auto tabular-nums text-xs text-muted">{x.start.slice(0, 4)}–{x.end.slice(0, 4)}</span>
                    </li>
                  ))}
                </ul>
                {data.yogini.method && <p className="mt-3 text-xs text-faint">{data.yogini.method}</p>}
              </>
            )}
            {system === 'char' && (data?.char_dasha ? (
              <>
                <p className="text-sm text-muted">Jaimini’s sign-based system: each period belongs to a zodiac sign. Current: <strong className="text-ink">{data.char_dasha.current?.sign ?? '—'}</strong>.</p>
                <Timeline periods={data.char_dasha.periods.map((x: DashaPeriod) => ({ ...x, lord: x.lord }))} today={today} />
                <ul className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {data.char_dasha.periods.map((x: DashaPeriod) => (
                    <li key={x.start} className="flex items-center gap-2 rounded-xl bg-surface2/50 px-3 py-2 text-sm">
                      <span className="font-semibold">{x.sign}</span><span className="text-faint">· ruled by {x.lord}</span>
                      <span className="ml-auto tabular-nums text-xs text-muted">{x.start.slice(0, 4)}–{x.end.slice(0, 4)}</span>
                    </li>
                  ))}
                </ul>
                {data.char_dasha.method && <p className="mt-3 text-xs text-faint">{data.char_dasha.method}</p>}
              </>
            ) : <p className="mt-3 text-sm text-muted">Char dasha needs a known birth time.</p>)}
          </Card>
          {data?.time_unknown && <p className="mt-4 text-xs text-coral">Birth time unknown: period dates are estimates and may be off by months.</p>}
        </>
      )}
    </>
  );
}

export default function PeriodsPage() {
  return <RequireChart>{(_chart, profile) => <Periods profile={profile} />}</RequireChart>;
}
