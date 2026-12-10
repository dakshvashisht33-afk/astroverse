'use client';

import { useMemo } from 'react';
import clsx from 'clsx';
import { SIGNS } from '@/lib/astro';

export type ChartStyle = 'north' | 'south';

export interface KundliPlacement { sign_index: number; dignity?: string; degree?: number }

const ABBR: Record<string, string> = { Sun: 'Su', Moon: 'Mo', Mars: 'Ma', Mercury: 'Me', Jupiter: 'Ju', Venus: 'Ve', Saturn: 'Sa', Rahu: 'Ra', Ketu: 'Ke' };

// Centres of the 12 cells of a North Indian diamond chart, house 1 at the top, counter-clockwise.
const NORTH: [number, number][] = [
  [200, 105], [110, 52], [52, 110], [105, 200], [52, 290], [110, 348],
  [200, 295], [290, 348], [348, 290], [295, 200], [348, 110], [290, 52],
];
// South Indian chart: fixed sign boxes, Pisces top-left, clockwise from Aries.
const SOUTH: [number, number][] = [
  [1, 0], [2, 0], [3, 0], [3, 1], [3, 2], [3, 3], [2, 3], [1, 3], [0, 3], [0, 2], [0, 1], [0, 0],
];

const strong = (d?: string) => d === 'Exalted' || d === 'Own sign';
const weak = (d?: string) => d === 'Debilitated' || d === 'Enemy sign';
const mark = (d?: string) => (d === 'Exalted' ? '↑' : d === 'Debilitated' ? '↓' : '');

function PlanetText({ list, x, y, size, selected }: { list: [string, KundliPlacement][]; x: number; y: number; size: number; selected?: string | null }) {
  const rows: [string, KundliPlacement][][] = [];
  for (let i = 0; i < list.length; i += 3) rows.push(list.slice(i, i + 3));
  return (
    <>
      {rows.map((row, r) => (
        <text key={r} x={x} y={y + r * (size + 3)} textAnchor="middle" fontSize={size} fontWeight="700">
          {row.map(([name, p], i) => (
            <tspan key={name} fill={selected === name ? 'rgb(var(--accent))' : strong(p.dignity) ? 'rgb(var(--sage))' : weak(p.dignity) ? 'rgb(var(--coral))' : 'rgb(var(--ink))'}>
              {i ? ' ' : ''}{ABBR[name] ?? name.slice(0, 2)}{mark(p.dignity)}
            </tspan>
          ))}
        </text>
      ))}
    </>
  );
}

/** Traditional square kundli (North or South Indian style), drawn with the app's theme colours. */
export default function VedicChart({
  planets, lagna, style, title, selected, className,
}: {
  planets: Record<string, KundliPlacement>;
  /** Sign index (0 = Aries) of the ascendant; null when the birth time is unknown. */
  lagna: number | null;
  style: ChartStyle;
  title?: string;
  selected?: string | null;
  className?: string;
}) {
  const bySign = useMemo(() => {
    const g: Record<number, [string, KundliPlacement][]> = {};
    Object.entries(planets).forEach(([n, p]) => { (g[p.sign_index] ||= []).push([n, p]); });
    return g;
  }, [planets]);

  // North Indian charts need a first house; without a birth time we start from Aries and say so.
  const first = lagna ?? 0;
  const line = 'rgb(var(--line))';

  return (
    <svg viewBox="0 0 400 400" role="img" className={clsx('h-auto w-full', className)}
      aria-label={`${title ?? 'Birth chart'} in ${style === 'north' ? 'North' : 'South'} Indian style${lagna == null ? ', without houses' : ''}.`}>
      <rect x="4" y="4" width="392" height="392" rx="14" fill="rgb(var(--surface-2))" fillOpacity="0.45" stroke={line} strokeOpacity="0.25" />
      {style === 'north' ? (
        <>
          <path d="M10 10 L390 390 M390 10 L10 390 M200 10 L390 200 L200 390 L10 200 Z" fill="none" stroke={line} strokeOpacity="0.3" strokeWidth="1.3" />
          {lagna != null && <path d="M200 10 L295 105 L200 200 L105 105 Z" fill="rgb(var(--accent))" fillOpacity="0.08" />}
          {NORTH.map(([x, y], i) => {
            const sign = (first + i) % 12;
            const list = bySign[sign] ?? [];
            const top = i === 0 || i === 3 || i === 6 || i === 9;
            return (
              <g key={i}>
                <text x={x} y={y - (top ? 34 : 18)} textAnchor="middle" fontSize="12" fontWeight="600" fill="rgb(var(--faint))">{sign + 1}</text>
                {i === 0 && lagna != null && <text x={x} y={y - 18} textAnchor="middle" fontSize="9" fontWeight="800" letterSpacing="1" fill="rgb(var(--accent))">ASC</text>}
                <PlanetText list={list} x={x} y={y + (top ? 2 : -1)} size={top ? 14 : 12} selected={selected} />
              </g>
            );
          })}
        </>
      ) : (
        <>
          {SOUTH.map(([c, r], sign) => {
            const x = 10 + c * 95, y = 10 + r * 95;
            const isLagna = sign === lagna;
            const house = lagna == null ? null : ((sign - lagna + 12) % 12) + 1;
            return (
              <g key={sign}>
                <rect x={x} y={y} width="95" height="95" fill={isLagna ? 'rgb(var(--accent))' : 'none'} fillOpacity={isLagna ? 0.1 : 0}
                  stroke={line} strokeOpacity="0.3" />
                <text x={x + 8} y={y + 16} fontSize="10" fill="rgb(var(--faint))">{SIGNS[sign].name.slice(0, 3)}</text>
                <text x={x + 87} y={y + 16} textAnchor="end" fontSize="9" fontWeight="700" fill={isLagna ? 'rgb(var(--accent))' : 'rgb(var(--faint))'}>
                  {isLagna ? 'ASC' : house ? `H${house}` : ''}
                </text>
                <PlanetText list={bySign[sign] ?? []} x={x + 47.5} y={y + 46} size={13} selected={selected} />
              </g>
            );
          })}
          <text x="200" y="192" textAnchor="middle" fontSize="17" fontFamily="var(--font-display)" fill="rgb(var(--ink))">{title ?? 'Rashi chart'}</text>
          <text x="200" y="214" textAnchor="middle" fontSize="10" fill="rgb(var(--faint))">Lahiri · whole-sign houses</text>
        </>
      )}
    </svg>
  );
}

export function KundliLegend() {
  return (
    <p className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-faint">
      <span><b className="text-sage">Green</b> strong (own sign / exalted ↑)</span>
      <span><b className="text-coral">Coral</b> uneasy (enemy sign / debilitated ↓)</span>
      <span>Su Sun · Mo Moon · Ma Mars · Me Mercury · Ju Jupiter · Ve Venus · Sa Saturn · Ra Rahu · Ke Ketu</span>
    </p>
  );
}
