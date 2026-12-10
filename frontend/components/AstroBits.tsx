'use client';

import clsx from 'clsx';
import { DIGNITY, planetByName } from '@/lib/astro';

const DIGNITY_CLS = { strong: 'bg-sage/15 text-sage', good: 'bg-sky/15 text-sky', neutral: 'bg-line/[0.08] text-muted', weak: 'bg-coral/15 text-coral' };

export function DignityBadge({ dignity }: { dignity?: string }) {
  const d = DIGNITY[dignity ?? ''];
  if (!d || d.label === '—') return <span className="text-faint">—</span>;
  return <span title={d.plain} className={clsx('rounded-full px-2 py-0.5 text-xs font-semibold', DIGNITY_CLS[d.tone])}>{d.label}</span>;
}

/** How each transiting planet's influence is traditionally felt. */
export const TRANSIT_TONE: Record<string, { label: string; cls: string; bg: string }> = {
  Jupiter: { label: 'Supportive', cls: 'text-sage', bg: 'bg-sage/[0.08] border-sage/25' },
  Venus: { label: 'Supportive', cls: 'text-sage', bg: 'bg-sage/[0.08] border-sage/25' },
  Saturn: { label: 'Demanding', cls: 'text-coral', bg: 'bg-coral/[0.08] border-coral/25' },
  Mars: { label: 'Energising', cls: 'text-coral', bg: 'bg-coral/[0.08] border-coral/25' },
  Rahu: { label: 'Unsettling', cls: 'text-lavender', bg: 'bg-lavender/[0.08] border-lavender/25' },
  Ketu: { label: 'Unsettling', cls: 'text-lavender', bg: 'bg-lavender/[0.08] border-lavender/25' },
};
export const DEFAULT_TONE = { label: 'Highlighting', cls: 'text-accent', bg: 'bg-accent/[0.08] border-accent/25' };

export interface TransitAspect { transiting: string; natal: string; aspect: string; separation: number }

export const plainTransit = (a: TransitAspect) => {
  const t = planetByName(a.transiting), n = planetByName(a.natal);
  return `Today’s ${a.transiting} (${t?.represents.toLowerCase()}) is looking at your birth ${a.natal} (${n?.represents.toLowerCase()}).`;
};

