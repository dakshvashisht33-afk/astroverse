'use client';

import { Check } from 'lucide-react';
import Logo from './Logo';
import Starfield from './Starfield';
import ThemeToggle from './ThemeToggle';
import ZodiacWheel from './ZodiacWheel';
import { LanguageSwitcher } from '@/lib/i18n';
import { SAMPLE_CHART } from '@/lib/sample';

const PERKS = [
  'Your kundli in North, South or wheel style',
  'Today’s muhurat, panchang and choghadiya',
  'Dasha timeline, yogas and 16 divisional charts',
  'Kundli matching, numerology and Astro AI',
];

export default function AuthFrame({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="relative grid min-h-screen lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <div className="relative z-10 flex flex-col px-5 py-6 sm:px-10">
        <header className="flex items-center justify-between gap-3">
          <Logo />
          <div className="flex items-center gap-2"><LanguageSwitcher className="hidden sm:inline-flex" /><ThemeToggle /></div>
        </header>
        <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">
          <h1 className="h-display text-3xl sm:text-4xl">{title}</h1>
          <p className="mt-2 text-muted">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </main>
        <p className="text-center text-xs text-faint">For reflection and entertainment. Not medical, legal or financial advice.</p>
      </div>
      <aside className="relative hidden overflow-hidden border-l border-line/[0.07] bg-elev/60 lg:block">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(60%_50%_at_60%_30%,rgb(var(--lavender)/0.18),transparent),radial-gradient(40%_40%_at_20%_90%,rgb(var(--accent)/0.14),transparent)]" />
        <Starfield className="opacity-50" />
        <div className="relative flex h-full flex-col items-center justify-center px-12">
          <div className="w-full max-w-[420px] animate-spin-slow"><ZodiacWheel chart={SAMPLE_CHART} decorative /></div>
          <ul className="mt-10 space-y-2.5">
            {PERKS.map((p) => <li key={p} className="flex items-center gap-2.5 text-sm text-muted"><Check className="h-4 w-4 text-sage" />{p}</li>)}
          </ul>
        </div>
      </aside>
    </div>
  );
}
