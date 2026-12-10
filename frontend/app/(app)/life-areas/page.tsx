'use client';

import { Suspense, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import clsx from 'clsx';
import {
  Baby, Briefcase, Clover, Coins, Dumbbell, Flower2, GraduationCap, HeartHandshake, Home, Infinity as InfinityIcon, Mountain, Scale, Sofa,
  Sparkles, Trees, Users, type LucideIcon,
} from 'lucide-react';
import RequireChart from '@/components/RequireChart';
import Term from '@/components/Term';
import VedicChart, { KundliLegend, type ChartStyle } from '@/components/VedicChart';
import { Card, PageHeader, Segmented, SignBadge, Skeleton } from '@/components/ui';
import { DignityBadge } from '@/components/AstroBits';
import { useResource } from '@/lib/data';
import { useLanguage } from '@/lib/i18n';
import { HOUSES, ordinal, PLANETS, VARGAS } from '@/lib/astro';
import type { BirthProfile, ChartData, VargaCharts } from '@/lib/types';

const ICONS: Record<string, LucideIcon> = {
  Sparkles, HeartHandshake, Briefcase, Trees, Sofa, Flower2, GraduationCap, Dumbbell, Mountain, Clover, Scale, Infinity: InfinityIcon,
  Coins, Users, Home, Baby,
};

function LifeAreas({ chart, profile }: { chart: ChartData; profile: BirthProfile }) {
  const { t } = useLanguage();
  const params = useSearchParams();
  const router = useRouter();
  const path = usePathname();
  const [style, setStyle] = useState<ChartStyle>('north');
  const d = Number(params.get('d')) || 9;
  const varga = VARGAS.find((v) => v.d === d) ?? VARGAS.find((v) => v.d === 9)!;
  const { data, error } = useResource<VargaCharts>(`/varga/charts/${profile.id}`);
  const vc = data?.charts[String(varga.d)];

  const select = (n: number) => router.replace(`${path}?d=${n}`, { scroll: false });
  const Icon = ICONS[varga.icon] ?? Sparkles;

  return (
    <>
      <PageHeader eyebrow={t('Life areas')}
        title="Zoom into one part of life"
        description={<>
          Vedic astrology uses 16 <Term id="varga">divisional charts</Term> (shodashvarga) to look at one area of life in detail.
          Pick an area to see where your planets fall in that chart.
        </>} />

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
        {VARGAS.map((v) => {
          const I = ICONS[v.icon] ?? Sparkles;
          const sel = v.d === varga.d;
          return (
            <button key={v.d} onClick={() => select(v.d)} aria-pressed={sel}
              className={clsx('flex items-center gap-3 rounded-2xl border p-3.5 text-left transition',
                sel ? 'border-accent bg-accent/[0.1] shadow-glow' : 'border-line/[0.08] bg-surface hover:border-line/[0.2]')}>
              <span className={clsx('grid h-10 w-10 shrink-0 place-items-center rounded-xl', sel ? 'bg-accent text-accent-ink' : 'bg-surface2 text-accent')}>
                <I className="h-5 w-5" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold leading-tight">{v.area}</span>
                <span className="block text-xs text-faint">D{v.d} · {v.sanskrit}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-accent/10 text-accent"><Icon className="h-6 w-6" /></span>
              <div>
                <h2 className="font-display text-2xl leading-tight">{varga.area}</h2>
                <p className="text-sm text-faint">D{varga.d} · {varga.sanskrit} chart</p>
              </div>
            </div>
            <Segmented label="Chart style" value={style} onChange={setStyle} options={[{ value: 'north', label: 'North' }, { value: 'south', label: 'South' }]} />
          </div>
          <p className="mt-4 text-[15px] leading-relaxed text-muted">{varga.plain}</p>
          {error && <p className="mt-4 text-sm text-coral">{error}</p>}
          {vc ? (
            <div className="mx-auto mt-4 max-w-[440px] space-y-3">
              <VedicChart planets={vc.planets} lagna={vc.lagna_sign_index} style={style} title={`D${vc.division} · ${vc.name}`} />
              <KundliLegend />
            </div>
          ) : !error && <Skeleton className="mx-auto mt-4 aspect-square max-w-[440px]" />}
          {profile.tob_unknown && varga.d >= 9 && (
            <p className="mt-3 text-xs text-coral">Detailed divisional charts depend heavily on an exact birth time; yours is unknown, so treat this as rough.</p>
          )}
        </Card>

        <Card>
          <h3 className="font-display text-xl">Your planets in this chart</h3>
          <p className="mt-1 text-sm text-muted">
            A planet in the <strong>same sign as in your birth chart</strong> (called vargottama) is considered especially strong.
          </p>
          {!vc && !error && <Skeleton className="mt-4 h-72" />}
          {vc && (
            <ul className="mt-4 divide-y divide-line/[0.06]">
              {PLANETS.filter((p) => vc.planets[p.name]).map((p) => {
                const e = vc.planets[p.name];
                const same = e.sign === chart.planets[p.name]?.sign;
                return (
                  <li key={p.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5 text-sm">
                    <span className="glyph w-6 text-center text-lg text-muted">{p.glyph}</span>
                    <span className="w-20 font-semibold">{p.name}</span>
                    <SignBadge sign={e.sign} size="sm" />
                    <span className="flex-1 truncate text-xs text-faint">{e.house ? `${ordinal(e.house)} house · ${HOUSES[e.house - 1].area}` : ''}</span>
                    <DignityBadge dignity={e.dignity} />
                    {same && varga.d !== 1 && <span className="chip border-sage/30 text-sage">Vargottama</span>}
                  </li>
                );
              })}
            </ul>
          )}
          {vc && <p className="mt-4 text-xs text-faint">Rising sign in this chart: {vc.lagna_sign ?? 'needs a birth time'}. Houses use the whole-sign method.</p>}
        </Card>
      </div>
    </>
  );
}

export default function LifeAreasPage() {
  return (
    <RequireChart>
      {(chart, profile) => (
        <Suspense fallback={<Skeleton className="h-96" />}>
          <LifeAreas chart={chart} profile={profile} />
        </Suspense>
      )}
    </RequireChart>
  );
}
