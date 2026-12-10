'use client';

import clsx from 'clsx';
import { RotateCcw } from 'lucide-react';
import RequireChart from '@/components/RequireChart';
import Term from '@/components/Term';
import { Card, CardTitle, PageHeader, SignBadge, Skeleton } from '@/components/ui';
import { useResource } from '@/lib/data';
import { useLanguage } from '@/lib/i18n';
import { DEFAULT_TONE, plainTransit, TRANSIT_TONE, type TransitAspect } from '@/components/AstroBits';
import { formatDegree, HOUSES, ordinal, PLANETS, planetByName } from '@/lib/astro';
import type { AdvancedData, BirthProfile, ChartData } from '@/lib/types';

function Sky({ chart, profile }: { chart: ChartData; profile: BirthProfile }) {
  const { t } = useLanguage();
  const { data, error } = useResource<AdvancedData>(`/chart/advanced/${profile.id}`);
  const tr = data?.transits as { positions: Record<string, { sign: string; sign_index: number; degree: number; retrograde: boolean }>; aspects: TransitAspect[] } | undefined;
  const sadeSati = data?.doshas?.sade_sati;
  // Houses counted from the rising sign, or from the Moon when the birth time is unknown.
  const fromLagna = !!chart.houses;
  const ref = chart.houses ? Math.floor(chart.houses.ascendant / 30) : (chart.planets.Moon?.sign_index ?? 0);

  return (
    <>
      <PageHeader eyebrow={t('Sky right now')} title="How today’s sky touches your chart"
        description={<>
          Planets keep moving after you’re born. Where they are now — their <Term id="transit">transits</Term> (gochar) — and
          which of your birth planets they “look at” colour the weeks and months ahead.
        </>} />

      {error && <p className="mb-4 text-sm text-coral">{error}</p>}
      {!data && !error && <Skeleton className="h-96" />}
      {tr && (
        <>
          {sadeSati && (
            <Card className={clsx('mb-5', sadeSati.active ? 'border-coral/30 bg-coral/[0.05]' : '')}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="eyebrow"><Term id="dosha">Sade Sati</Term> check</p>
                  <p className="mt-1 font-display text-2xl">{sadeSati.active ? `Active · ${sadeSati.phase}` : 'Not active right now'}</p>
                </div>
                <span className="chip">Saturn in {sadeSati.transit_saturn_sign} · your Moon in {sadeSati.natal_moon_sign}</span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Sade Sati is the roughly 7½ years when Saturn passes the sign before, on and after your Moon sign. Traditionally a time of
                responsibility, hard work and slow, solid growth — not a time of doom. {sadeSati.method}
              </p>
            </Card>
          )}

          <Card>
            <CardTitle title="Active influences"
              hint={<>Where a planet today casts a classical (Parashari) <Term id="aspect">aspect</Term> on one of your birth planets.</>} />
            {tr.aspects.length === 0 ? (
              <p className="rounded-xl bg-surface2/60 p-4 text-sm text-muted">Nothing major right now — a steady, quiet period.</p>
            ) : (
              <div className="grid gap-3 md:grid-cols-2">
                {tr.aspects.map((a) => {
                  const p = planetByName(a.transiting);
                  const tone = TRANSIT_TONE[a.transiting] ?? DEFAULT_TONE;
                  return (
                    <div key={a.transiting + a.natal + a.aspect} className={clsx('rounded-xl border p-4', tone.bg)}>
                      <div className="flex items-center gap-3">
                        <span className="glyph grid h-10 w-10 place-items-center rounded-xl bg-surface text-xl">{p?.glyph}</span>
                        <div className="flex-1">
                          <p className="font-semibold">{a.transiting} → your {a.natal}</p>
                          <p className={clsx('text-xs font-semibold', tone.cls)}>{tone.label} · {a.aspect}</p>
                        </div>
                      </div>
                      <p className="mt-3 text-sm text-muted">{plainTransit(a)}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          <Card className="mt-5">
            <CardTitle title="Then and now"
              hint={`Each planet’s sign at your birth compared with today, and which of your houses it’s passing through (counted from your ${fromLagna ? 'rising sign' : 'Moon sign, as the birth time is unknown'}).`} />
            <div className="-mx-5 overflow-x-auto sm:-mx-6">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="text-xs text-faint">
                  <tr className="border-b border-line/[0.08]">
                    <th className="px-5 py-2 font-medium sm:px-6">Planet</th>
                    <th className="px-3 py-2 font-medium">At your birth</th>
                    <th className="px-3 py-2 font-medium">Today</th>
                    <th className="px-3 py-2 font-medium">Now lighting up</th>
                  </tr>
                </thead>
                <tbody>
                  {PLANETS.filter((p) => tr.positions[p.name]).map((p) => {
                    const now = tr.positions[p.name];
                    const h = ((now.sign_index - ref + 12) % 12) + 1;
                    return (
                      <tr key={p.id} className="border-b border-line/[0.05] last:border-0">
                        <td className="px-5 py-3 sm:px-6"><span className="glyph mr-2 text-muted">{p.glyph}</span><span className="font-semibold">{p.name}</span></td>
                        <td className="px-3 py-3"><SignBadge sign={chart.planets[p.name]?.sign} size="sm" /></td>
                        <td className="px-3 py-3">
                          <SignBadge sign={now.sign} size="sm" /> <span className="ml-1 text-xs tabular-nums text-faint">{formatDegree(now.degree)}</span>
                          {now.retrograde && p.name !== 'Rahu' && p.name !== 'Ketu' && (
                            <span className="ml-2 inline-flex items-center gap-1 text-xs text-lavender"><RotateCcw className="h-3 w-3" /><Term id="retrograde">retrograde</Term></span>
                          )}
                        </td>
                        <td className="px-3 py-3 text-muted">{ordinal(h)} house · {HOUSES[h - 1]?.area}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="mt-4 text-xs text-faint">
              Sidereal (Lahiri) positions for today. Fast planets (Moon, Mercury) change daily; slow ones (Saturn, Rahu) stay for a year or more.
            </p>
          </Card>
        </>
      )}
    </>
  );
}

export default function SkyPage() {
  return <RequireChart>{(chart, profile) => <Sky chart={chart} profile={profile} />}</RequireChart>;
}
