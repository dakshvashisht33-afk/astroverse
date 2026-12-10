'use client';

import { useState } from 'react';
import clsx from 'clsx';
import { CalendarRange } from 'lucide-react';
import RequireChart from '@/components/RequireChart';
import Term from '@/components/Term';
import { Card, ELEMENT_BG, ELEMENT_TEXT, PageHeader, Skeleton } from '@/components/ui';
import { bigThree, useResource } from '@/lib/data';
import { useLanguage } from '@/lib/i18n';
import { topicMeta } from '@/lib/horoscope';
import { ELEMENT_LABEL, signByName } from '@/lib/astro';
import type { Horoscope, Period } from '@/lib/types';

const PERIODS: { value: Period; label: string; hint: string }[] = [
  { value: 'daily', label: 'Today', hint: 'A focused look at today' },
  { value: 'tomorrow', label: 'Tomorrow', hint: 'A preview of the next day' },
  { value: 'weekly', label: 'This week', hint: 'Themes for the week ahead' },
  { value: 'monthly', label: 'This month', hint: 'The month’s main currents' },
  { value: 'yearly', label: 'This year', hint: 'Twelve months, one by one' },
];

function Reading({ profileId, period }: { profileId: string; period: Period }) {
  const { data, error, loading } = useResource<Horoscope>(`/horoscope/personalized/${profileId}/${period}`);
  if (error) return <Card><p className="text-sm text-coral">{error}</p></Card>;
  if (loading || !data) return <div className="grid gap-4 sm:grid-cols-2"><Skeleton className="h-48" /><Skeleton className="h-48" /><Skeleton className="h-48" /><Skeleton className="h-48" /></div>;

  return (
    <div className="space-y-5">
      <p className="flex items-center gap-2 text-sm text-muted"><CalendarRange className="h-4 w-4 text-accent" /> {data.title} · {data.date_range}</p>
      {data.overview && (
        <Card className="bg-gradient-to-br from-accent/[0.08] via-transparent to-lavender/[0.08]">
          <p className="eyebrow">The year in brief</p>
          <p className="mt-2 leading-relaxed text-ink/90">{data.overview}</p>
        </Card>
      )}
      {data.sections?.length ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {data.sections.map((s, i) => {
            const { icon: Icon, tone } = topicMeta(s.topic);
            return (
              <Card key={s.topic} as="article" className={clsx(i === data.sections!.length - 1 && data.sections!.length % 2 === 1 && 'sm:col-span-2')}>
                <div className="flex items-center gap-3">
                  <span className={clsx('grid h-10 w-10 place-items-center rounded-xl', tone)}><Icon className="h-5 w-5" /></span>
                  <h3 className="font-display text-xl">{s.topic}</h3>
                </div>
                <p className="mt-3 text-[15px] leading-7 text-muted">{s.content}</p>
              </Card>
            );
          })}
        </div>
      ) : null}
      {data.months?.length ? (
        <div className="grid gap-4 md:grid-cols-2">
          {data.months.map((m, i) => (
            <Card key={m.month} as="article">
              <div className="flex items-center gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-accent/[0.12] font-display text-sm text-accent">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="font-display text-xl">{m.month}</h3>
              </div>
              <p className="mt-3 text-sm leading-7 text-muted">{m.content}</p>
            </Card>
          ))}
        </div>
      ) : null}
      <p className="text-xs leading-relaxed text-faint">{data.method} {data.notice}</p>
    </div>
  );
}

export default function HoroscopePage() {
  const { t } = useLanguage();
  const [period, setPeriod] = useState<Period>('daily');
  return (
    <RequireChart>
      {(chart, profile) => {
        const b = bigThree(chart)!;
        const moon = signByName(b.moon);
        return (
          <>
            <PageHeader eyebrow={t('Horoscope')} title={`${profile.label}’s forecast`}
              description={<>
                Written for <em>this</em> chart, not just a star sign: today’s planets (<Term id="transit">transits</Term>) are compared with
                where they were at birth, then summed up for love, money, career, wellbeing and spirit.
              </>} />

            <div role="radiogroup" aria-label="Forecast period" className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {PERIODS.map((p) => (
                <button key={p.value} role="radio" aria-checked={period === p.value} onClick={() => setPeriod(p.value)}
                  className={clsx('rounded-2xl border p-3 text-left transition',
                    period === p.value ? 'border-accent bg-accent/[0.1]' : 'border-line/[0.08] bg-surface hover:border-line/[0.2]',
                    p.value === 'yearly' && 'col-span-2 sm:col-span-1')}>
                  <span className="block font-semibold">{p.label}</span>
                  <span className="block text-xs text-faint">{p.hint}</span>
                </button>
              ))}
            </div>

            <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_300px]">
              <Reading profileId={profile.id} period={period} />
              {moon && (
                <aside className="space-y-5">
                  <Card className={clsx('relative overflow-hidden', ELEMENT_BG[moon.element])}>
                    <span aria-hidden className={clsx('glyph absolute -right-4 -top-6 text-[140px] leading-none opacity-[0.15]', ELEMENT_TEXT[moon.element])}>{moon.glyph}</span>
                    <p className="eyebrow">Your <Term id="moon-sign">Moon sign</Term> (rashi)</p>
                    <p className="mt-1 font-display text-3xl">{moon.name}</p>
                    <p className="mt-3 text-sm leading-relaxed text-muted">{moon.plain}</p>
                    <dl className="mt-4 space-y-2 text-sm">
                      <div className="flex justify-between"><dt className="text-faint"><Term id="element">Element</Term></dt><dd className={ELEMENT_TEXT[moon.element]}>{ELEMENT_LABEL[moon.element].name}</dd></div>
                      <div className="flex justify-between"><dt className="text-faint"><Term id="modality">Modality</Term></dt><dd>{moon.modality}</dd></div>
                      <div className="flex justify-between"><dt className="text-faint"><Term id="ruler">Ruled by</Term></dt><dd>{moon.ruler}</dd></div>
                    </dl>
                  </Card>
                  <Card className="bg-surface2/60 text-sm text-muted">
                    <p className="font-semibold text-ink">Why the Moon sign?</p>
                    <p className="mt-1 leading-relaxed">Vedic forecasts (rashifal) traditionally count from the Moon. Your Sun is in {b.sun}{b.rising ? ` and your rising sign is ${b.rising}` : ''}.</p>
                  </Card>
                </aside>
              )}
            </div>
          </>
        );
      }}
    </RequireChart>
  );
}
