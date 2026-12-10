'use client';

import { useMemo } from 'react';
import clsx from 'clsx';
import { findAspect, planetByName, SIGNS, signFromLongitude, type AspectTone } from '@/lib/astro';
import type { ChartData } from '@/lib/types';

const C = 300;
const R_OUT = 292;
const R_SIGN_IN = 240;
const R_HOUSE_IN = 206;
const R_PLANET = 172;
const R_ASPECT = 112;

const TONE_COLOR: Record<AspectTone, string> = {
  harmonious: 'rgb(var(--sage))',
  challenging: 'rgb(var(--coral))',
  intense: 'rgb(var(--accent))',
};

const ELEMENT_VAR = { fire: '--fire', earth: '--earth', air: '--air', water: '--water' } as const;

interface Props {
  chart: ChartData;
  selected?: string | null;
  onSelect?: (planet: string | null) => void;
  decorative?: boolean;
  className?: string;
}

export default function ZodiacWheel({ chart, selected, onSelect, decorative, className }: Props) {
  const houses = chart.houses;
  // Without a birth time there is no Ascendant: put 0° Aries at 9 o'clock instead.
  const asc = houses?.ascendant ?? 0;

  // Longitude → SVG point. Ascendant sits at 9 o'clock; the zodiac runs counter-clockwise.
  // Rounded so server and browser render identical numbers (their Math.cos can differ in the last digits).
  const pt = (lon: number, r: number) => {
    const a = ((180 + lon - asc) * Math.PI) / 180;
    const round = (n: number) => Math.round(n * 100) / 100;
    return { x: round(C + r * Math.cos(a)), y: round(C - r * Math.sin(a)) };
  };

  const arc = (from: number, to: number, r1: number, r2: number) => {
    const a = pt(from, r1), b = pt(to, r1), c = pt(to, r2), d = pt(from, r2);
    return `M${a.x},${a.y} A${r1},${r1} 0 0 0 ${b.x},${b.y} L${c.x},${c.y} A${r2},${r2} 0 0 1 ${d.x},${d.y} Z`;
  };

  const planets = useMemo(() => Object.entries(chart.planets).map(([name, p]) => ({ name, ...p })), [chart]);

  // Spread planets that sit close together so their glyphs never overlap.
  const placed = useMemo(() => {
    const sorted = [...planets].sort((a, b) => a.longitude - b.longitude);
    const disp = sorted.map((p) => p.longitude);
    const MIN = 10;
    for (let pass = 0; pass < 6; pass++) {
      for (let i = 1; i < disp.length; i++) {
        if (disp[i] - disp[i - 1] < MIN) disp[i] = disp[i - 1] + MIN;
      }
    }
    return sorted.map((p, i) => ({ ...p, display: disp[i] }));
  }, [planets]);

  const aspects = useMemo(() => {
    const out: { a: string; b: string; tone: AspectTone; la: number; lb: number }[] = [];
    for (let i = 0; i < planets.length; i++) {
      for (let j = i + 1; j < planets.length; j++) {
        const asp = findAspect(planets[i].longitude, planets[j].longitude);
        const nodes = (planets[i].name === 'Rahu' && planets[j].name === 'Ketu') || (planets[i].name === 'Ketu' && planets[j].name === 'Rahu');
        if (asp && asp.angle !== 0 && !nodes) {
          out.push({ a: planets[i].name, b: planets[j].name, tone: asp.tone, la: planets[i].longitude, lb: planets[j].longitude });
        }
      }
    }
    return out;
  }, [planets]);

  const cusps = houses?.cusps ?? [];

  return (
    <svg viewBox="0 0 600 600" className={clsx('h-auto w-full select-none', className)} role="img"
      aria-label={houses ? `Birth chart wheel. Rising sign ${signFromLongitude(asc).name}.` : 'Birth chart wheel without houses (birth time unknown).'}>
      <defs>
        <radialGradient id="wheel-core" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgb(var(--accent))" stopOpacity="0.10" />
          <stop offset="100%" stopColor="rgb(var(--accent))" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx={C} cy={C} r={R_OUT} fill="rgb(var(--surface-2))" fillOpacity="0.35" />

      {/* Zodiac ring: 12 signs, tinted by element */}
      {SIGNS.map((s, i) => {
        const start = i * 30;
        const mid = pt(start + 15, (R_OUT + R_SIGN_IN) / 2);
        return (
          <g key={s.id}>
            <path d={arc(start, start + 30, R_OUT, R_SIGN_IN)} fill={`rgb(var(${ELEMENT_VAR[s.element]}))`}
              fillOpacity={i % 2 ? 0.10 : 0.16} stroke="rgb(var(--line))" strokeOpacity="0.14" />
            <text x={mid.x} y={mid.y} textAnchor="middle" dominantBaseline="central" fontSize="24"
              className="glyph" fill={`rgb(var(${ELEMENT_VAR[s.element]}))`}>
              {s.glyph}
              <title>{s.name}</title>
            </text>
          </g>
        );
      })}

      {/* Degree ticks */}
      {Array.from({ length: 72 }, (_, i) => {
        const lon = i * 5;
        const a = pt(lon, R_SIGN_IN), b = pt(lon, R_SIGN_IN + (i % 6 === 0 ? 0 : 6));
        return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="rgb(var(--line))" strokeOpacity="0.25" />;
      })}

      {/* House ring */}
      <circle cx={C} cy={C} r={R_SIGN_IN} fill="none" stroke="rgb(var(--line))" strokeOpacity="0.2" />
      <circle cx={C} cy={C} r={R_HOUSE_IN} fill="none" stroke="rgb(var(--line))" strokeOpacity="0.14" />
      {cusps.map((cusp, i) => {
        const next = cusps[(i + 1) % 12];
        const span = (((next - cusp) % 360) + 360) % 360;
        const label = pt(cusp + span / 2, (R_SIGN_IN + R_HOUSE_IN) / 2);
        const outer = pt(cusp, R_SIGN_IN), inner = pt(cusp, R_ASPECT);
        const angular = i % 3 === 0;
        return (
          <g key={i}>
            <line x1={outer.x} y1={outer.y} x2={inner.x} y2={inner.y} stroke="rgb(var(--line))"
              strokeOpacity={angular ? 0.38 : 0.14} strokeWidth={angular ? 1.4 : 1} />
            <text x={label.x} y={label.y} textAnchor="middle" dominantBaseline="central" fontSize="12"
              fill="rgb(var(--faint))" fontWeight="600">{i + 1}</text>
          </g>
        );
      })}

      {/* Aspect web */}
      <circle cx={C} cy={C} r={R_ASPECT} fill="url(#wheel-core)" stroke="rgb(var(--line))" strokeOpacity="0.16" />
      {aspects.map((x, i) => {
        const a = pt(x.la, R_ASPECT), b = pt(x.lb, R_ASPECT);
        const active = !selected || selected === x.a || selected === x.b;
        return (
          <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={TONE_COLOR[x.tone]}
            strokeOpacity={active ? (selected ? 0.95 : 0.55) : 0.07} strokeWidth={selected && active ? 1.8 : 1.1}
            className="transition-[stroke-opacity] duration-300" />
        );
      })}

      {/* Axes: Ascendant / Descendant and Midheaven */}
      {houses && (() => {
        const a1 = pt(asc, R_OUT + 4), a2 = pt(asc + 180, R_OUT + 4);
        const m = pt(houses.midheaven, R_SIGN_IN);
        const mIn = pt(houses.midheaven, R_ASPECT);
        return (
          <g pointerEvents="none">
            <line x1={a1.x} y1={a1.y} x2={a2.x} y2={a2.y} stroke="rgb(var(--accent))" strokeOpacity="0.5" strokeDasharray="2 5" />
            <line x1={m.x} y1={m.y} x2={mIn.x} y2={mIn.y} stroke="rgb(var(--lavender))" strokeOpacity="0.6" strokeDasharray="2 5" />
            <text x={a1.x + 10} y={a1.y - 10} fontSize="11" fontWeight="700" fill="rgb(var(--accent))" letterSpacing="1">ASC</text>
            <text x={m.x} y={m.y + 16} textAnchor="middle" fontSize="11" fontWeight="700" fill="rgb(var(--lavender))" letterSpacing="1">MC</text>
          </g>
        );
      })()}

      {/* Planets */}
      {placed.map((p) => {
        const real = pt(p.longitude, R_HOUSE_IN);
        const realIn = pt(p.longitude, R_HOUSE_IN - 8);
        const g = pt(p.display, R_PLANET);
        const dot = pt(p.longitude, R_ASPECT);
        const info = planetByName(p.name);
        const el = signFromLongitude(p.longitude).element;
        const isSel = selected === p.name;
        const dim = selected && !isSel;
        return (
          <g key={p.name} className={clsx(!decorative && 'cursor-pointer', 'transition-opacity duration-300')}
            opacity={dim ? 0.35 : 1}
            onClick={decorative ? undefined : () => onSelect?.(isSel ? null : p.name)}
            onKeyDown={decorative ? undefined : (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect?.(isSel ? null : p.name); } }}
            tabIndex={decorative ? undefined : 0} role={decorative ? undefined : 'button'}
            aria-label={decorative ? undefined : `${p.name} in ${p.sign}`} aria-pressed={decorative ? undefined : isSel}>
            <line x1={real.x} y1={real.y} x2={realIn.x} y2={realIn.y} stroke={`rgb(var(${ELEMENT_VAR[el]}))`} strokeWidth="2" />
            <circle cx={dot.x} cy={dot.y} r="2.5" fill={`rgb(var(${ELEMENT_VAR[el]}))`} />
            <circle cx={g.x} cy={g.y} r={isSel ? 19 : 16} fill="rgb(var(--surface))"
              stroke={`rgb(var(${ELEMENT_VAR[el]}))`} strokeWidth={isSel ? 2.4 : 1.4} className="transition-all duration-200" />
            <text x={g.x} y={g.y + 1} textAnchor="middle" dominantBaseline="central" fontSize="17" className="glyph" fill="rgb(var(--ink))">
              {info?.glyph ?? p.name[0]}
            </text>
            <title>{`${p.name} in ${p.sign} ${Math.floor(p.degree)}°`}</title>
          </g>
        );
      })}
    </svg>
  );
}
