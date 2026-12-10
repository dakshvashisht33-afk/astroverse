'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import clsx from 'clsx';
import { ArrowRight, Hourglass, Moon, Send, Sun, Sunrise } from 'lucide-react';
import RequireChart from '@/components/RequireChart';
import Term from '@/components/Term';
import DayTimeline, { fmt12, isGood, useNowHour, windowStatus } from '@/components/DayTimeline';
import { DEFAULT_TONE, TRANSIT_TONE, type TransitAspect } from '@/components/AstroBits';
import { Card, CardTitle, ELEMENT_TEXT, LinkArrow, PageHeader, Skeleton } from '@/components/ui';
import { bigThree, useResource } from '@/lib/data';
import { useLanguage } from '@/lib/i18n';
import { useClientNow } from '@/lib/useClientNow';
import { ELEMENT_LABEL, planetByName, SIGNS, signByName, type Element } from '@/lib/astro';
import { firstSentence, topicMeta } from '@/lib/horoscope';
import type { AdvancedData, BirthProfile, ChartData, Horoscope, TimingData } from '@/lib/types';

const greeting = (d: Date | null) => {
  if (!d) return 'Welcome';
  const h = d.getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
};

function BigThree({ chart, approxRising }: { chart: ChartData; approxRising: boolean }) {
  const b = bigThree(chart)!;
  const items = [
    { key: 'sun', label: 'Sun sign', term: 'sun-sign', sign: b.sun, icon: Sun, what: 'Your core self' },
    { key: 'moon', label: 'Moon sign', term: 'moon-sign', sign: b.moon, icon: Moon, what: 'Your emotional side' },
    { key: 'rising', label: 'Rising sign', term: 'ascendant', sign: b.rising, icon: Sunrise, what: 'How others see you' },
  ];
  return (
    <Card className="lg:col-span-2">
      <CardTitle title={<>Your <Term id="big-three">big three</Term></>} hint="The quickest way to understand a chart."
        action={<LinkArrow href="/chart">Full chart</LinkArrow>} />
      <div className="grid gap-3 sm:grid-cols-3">
        {items.map(({ key, label, term, sign, icon: Icon, what }) => {
          const s = signByName(sign);
          if (!s) return (
            <div key={key} className="rounded-xl border border-dashed border-line/[0.14] p-4">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-faint"><Icon className="h-3.5 w-3.5" /> <Term id={term}>{label}</Term></p>
              <p className="mt-2 font-display text-xl xl:text-2xl text-faint">Unknown</p>
              <p className="mt-3 text-sm text-muted">Needs a birth time. Add the person again with their time of birth to see it.</p>
            </div>
          );
          return (
            <div key={key} className="relative overflow-hidden rounded-xl border border-line/[0.08] bg-surface2/60 p-4">
              <span aria-hidden className={clsx('glyph absolute -right-2 -top-4 text-[88px] leading-none opacity-[0.12]', ELEMENT_TEXT[s.element])}>{s.glyph}</span>
              <p className="flex items-center gap-1.5 text-xs font-semibold text-faint">
                <Icon className="h-3.5 w-3.5" /> <Term id={term}>{label}</Term>
              </p>
              <p className="mt-2 font-display text-xl break-words xl:text-2xl">{s.name}</p>
              <p className="text-xs text-faint">{what}</p>
              <p className="mt-3 text-sm leading-relaxed text-muted">{s.plain}</p>
              {key === 'sun' && <p className="mt-2 text-xs text-faint">Vedic zodiac — may differ from your Western sign.</p>}
              {key === 'rising' && approxRising && (
                <p className="mt-2 text-xs text-coral">Approximate — birth time unknown.</p>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}

function ElementBalance({ chart }: { chart: ChartData }) {
  const counts: Record<Element, number> = { fire: 0, earth: 0, air: 0, water: 0 };
  Object.values(chart.planets).forEach((p) => { const s = signByName(p.sign); if (s) counts[s.element]++; });
  const total = Object.values(counts).reduce((a, b) => a + b, 0) || 1;
  const top = (Object.keys(counts) as Element[]).sort((a, b) => counts[b] - counts[a])[0];
  return (
    <Card>
      <CardTitle title={<>Your <Term id="element">elements</Term></>} hint="Which energy your planets lean toward." />
      <div className="flex h-3 overflow-hidden rounded-full">
        {(Object.keys(counts) as Element[]).map((e) => (
          <div key={e} className={`bg-${e}`} style={{ width: `${(counts[e] / total) * 100}%` }} title={`${ELEMENT_LABEL[e].name}: ${counts[e]}`} />
        ))}
      </div>
      <ul className="mt-4 space-y-2.5">
        {(Object.keys(counts) as Element[]).map((e) => (
          <li key={e} className="flex items-center gap-3 text-sm">
            <span className={`h-2.5 w-2.5 rounded-full bg-${e}`} />
            <span className="w-14 font-medium">{ELEMENT_LABEL[e].name}</span>
            <span className="flex-1 text-xs text-faint">{ELEMENT_LABEL[e].plain}</span>
            <span className="tabular-nums text-muted">{counts[e]}</span>
          </li>
        ))}
      </ul>
      <p className="mt-4 rounded-xl bg-surface2/70 p-3 text-sm text-muted">
        Mostly <span className={clsx('font-semibold', ELEMENT_TEXT[top])}>{ELEMENT_LABEL[top].name.toLowerCase()}</span>:{' '}
        {ELEMENT_LABEL[top].plain.toLowerCase()}.
      </p>
    </Card>
  );
}

function TodayTiming() {
  const { data, error } = useResource<TimingData>('/timing/daily');
  const now = useNowHour(data?.timezone);
  return (
    <Card className="lg:col-span-2">
      <CardTitle title="Today’s timing" hint="When to start important things, and when to wait." action={<LinkArrow href="/timing">Details</LinkArrow>} />
      {error ? <p className="text-sm text-coral">{error}</p> : !data ? <Skeleton className="h-24" /> : (
        <>
          <DayTimeline data={data} compact />
          {data.panchang && (
            <p className="mt-4 text-xs text-faint">
              {data.panchang.weekday} · <Term id="panchang">Tithi</Term> {data.panchang.tithi} · <Term id="nakshatra">Nakshatra</Term> {data.panchang.nakshatra}
            </p>
          )}
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {[...data.windows].sort((a, b) => Number(isGood(b)) - Number(isGood(a))).map((w) => {
              const st = windowStatus(w, now);
              const good = isGood(w);
              return (
                <div key={w.name} className={clsx('rounded-xl border p-3.5', good ? 'border-sage/25 bg-sage/[0.06]' : 'border-coral/25 bg-coral/[0.06]', st === 'past' && 'opacity-50')}>
                  <div className="flex items-center justify-between gap-2">
                    <span className={clsx('text-sm font-semibold', good ? 'text-sage' : 'text-coral')}>{good ? 'Good time' : 'Best avoided'}</span>
                    <span className="text-xs text-faint">{st === 'now' ? 'Happening now' : st === 'past' ? 'Passed' : 'Later today'}</span>
                  </div>
                  <p className="mt-1 text-sm font-medium">{w.name}</p>
                  <p className="text-sm text-muted">{fmt12(w.start)} – {fmt12(w.end)}</p>
                </div>
              );
            })}
          </div>
        </>
      )}
    </Card>
  );
}

function TodayHoroscope({ profileId }: { profileId: string }) {
  const { data, error } = useResource<Horoscope>(`/horoscope/personalized/${profileId}/daily`);
  return (
    <Card>
      <CardTitle title="Today’s forecast" hint="Written for your chart and today’s planets." />
      {error ? <p className="text-sm text-coral">{error}</p> : !data ? <Skeleton className="h-40" /> : (
        <ul className="space-y-3">
          {(data.sections ?? []).map(({ topic, content }) => {
            const { icon: Icon, tone } = topicMeta(topic);
            return (
              <li key={topic} className="flex gap-3">
                <span className={clsx('grid h-8 w-8 shrink-0 place-items-center rounded-lg', tone)}><Icon className="h-4 w-4" /></span>
                <span className="text-sm"><span className="font-semibold">{topic}</span><span className="block text-muted">{firstSentence(content)}</span></span>
              </li>
            );
          })}
        </ul>
      )}
      <div className="mt-4"><LinkArrow href="/horoscope">Full reading & other periods</LinkArrow></div>
    </Card>
  );
}

function LifeChapter({ data }: { data: AdvancedData | null }) {
  const today = useClientNow();
  const iso = today?.toISOString().slice(0, 10);
  const cur = data?.vimshottari?.current;
  const anta = iso ? cur?.antardashas?.find((a) => a.start <= iso && iso < a.end) : undefined;
  const p = planetByName(cur?.lord);
  return (
    <Card>
      <CardTitle title="Your life chapter" hint={<>The planet whose <Term id="dasha">dasha</Term> period you’re in.</>} />
      {!data ? <Skeleton className="h-32" /> : !cur ? <p className="text-sm text-muted">Not available for this chart.</p> : (
        <>
          <div className="flex items-center gap-3">
            <span className="glyph grid h-12 w-12 place-items-center rounded-xl bg-accent/[0.12] text-2xl text-accent">{p?.glyph ?? <Hourglass className="h-5 w-5" />}</span>
            <div>
              <p className="font-display text-2xl leading-tight">{cur.lord} period</p>
              <p className="text-xs text-faint">{cur.start.slice(0, 4)} – {cur.end.slice(0, 4)}</p>
            </div>
          </div>
          <p className="mt-3 text-sm text-muted">
            Theme: <strong className="text-ink">{p?.represents.toLowerCase()}</strong>.
            {anta && <> Right now the sub-period is <strong className="text-ink">{anta.lord}</strong>, until {anta.end}.</>}
          </p>
        </>
      )}
      <div className="mt-4"><LinkArrow href="/periods">Your whole timeline</LinkArrow></div>
    </Card>
  );
}

function SkyHighlights({ data }: { data: AdvancedData | null }) {
  const list: TransitAspect[] = data?.transits?.aspects ?? [];
  return (
    <Card>
      <CardTitle title="Sky right now" hint={<>Planets today <Term id="transit">touching</Term> your chart.</>} />
      {!data ? <Skeleton className="h-32" /> : list.length === 0 ? (
        <p className="text-sm text-muted">A quiet sky for you today — no major planetary links to your chart.</p>
      ) : (
        <ul className="space-y-3">
          {list.slice(0, 4).map((a) => {
            const p = planetByName(a.transiting);
            const tone = TRANSIT_TONE[a.transiting] ?? DEFAULT_TONE;
            return (
              <li key={a.transiting + a.natal + a.aspect} className="flex items-center gap-3 text-sm">
                <span className="glyph grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-surface2 text-lg">{p?.glyph}</span>
                <span className="flex-1">
                  <span className="font-semibold">{a.transiting}</span> <span className="text-muted">→ your {a.natal}</span>
                  <span className={clsx('block text-xs', tone.cls)}>{tone.label} · {p?.represents}</span>
                </span>
              </li>
            );
          })}
        </ul>
      )}
      <div className="mt-4"><LinkArrow href="/sky">See the whole sky</LinkArrow></div>
    </Card>
  );
}

function QuickAsk() {
  const router = useRouter();
  const [q, setQ] = useState('');
  const ideas = ['What stands out in my birth chart?', 'How can I work with my current dasha?', 'What chart factors shape my career?'];
  const go = (text: string) => router.push(`/ask?q=${encodeURIComponent(text)}`);
  return (
    <Card className="relative overflow-hidden lg:col-span-3">
      <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-accent/[0.08] via-transparent to-lavender/[0.1]" />
      <div className="relative grid gap-6 lg:grid-cols-[1fr_1.2fr] lg:items-center">
        <div>
          <h2 className="font-display text-2xl">Ask Astro AI anything</h2>
          <p className="mt-1 text-sm text-muted">An AI astrologer that has read your chart. Ask in your own words — no astrology knowledge needed.</p>
        </div>
        <div>
          <form onSubmit={(e) => { e.preventDefault(); if (q.trim()) go(q.trim()); }} className="flex gap-2">
            <input className="field" value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. Is this a good year to change jobs?" />
            <button className="btn-primary !px-3.5" aria-label="Ask"><Send className="h-4 w-4" /></button>
          </form>
          <div className="mt-3 flex flex-wrap gap-2">
            {ideas.map((i) => <button key={i} onClick={() => go(i)} className="chip hover:border-accent/40 hover:text-ink">{i}</button>)}
          </div>
        </div>
      </div>
    </Card>
  );
}


function DashboardBody({ chart, profile }: { chart: ChartData; profile: BirthProfile }) {
  const { t } = useLanguage();
  const today = useClientNow();
  const { data: adv } = useResource<AdvancedData>(`/chart/advanced/${profile.id}`);
  const b = bigThree(chart)!;
  const sun = signByName(b.sun) ?? SIGNS[0];
  return (
    <>
      <PageHeader
        eyebrow={today ? today.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' }) : ' '}
        title={<>{t(greeting(today))}, {profile.label}.</>}
        description={<>Here’s your day at a glance. {sun.name} Sun, {b.moon} Moon{b.rising ? `, ${b.rising} Rising` : ''}.</>}
        actions={<Link href="/chart" className="btn-ghost">Open birth chart <ArrowRight className="h-4 w-4" /></Link>}
      />
      <div className="grid gap-5 lg:grid-cols-3">
        <BigThree chart={chart} approxRising={profile.tob_unknown} />
        <ElementBalance chart={chart} />
        <TodayTiming />
        <TodayHoroscope profileId={profile.id} />
        <QuickAsk />
        <LifeChapter data={adv} />
        <SkyHighlights data={adv} />
        <Card>
          <CardTitle title="Go deeper" hint="Pick a part of life." />
          <div className="grid gap-2">
            {[
              { href: '/life-areas?d=9', t: 'Love & marriage', s: 'Partnership chart (D9)' },
              { href: '/life-areas?d=10', t: 'Career & status', s: 'Career chart (D10)' },
              { href: '/match', t: 'Check a match', s: 'Kundli milan · 36 gunas' },
            ].map((x) => (
              <Link key={x.href} href={x.href} className="group flex items-center justify-between rounded-xl border border-line/[0.08] p-3 transition hover:border-accent/30 hover:bg-line/[0.03]">
                <span><span className="block text-sm font-semibold">{x.t}</span><span className="block text-xs text-faint">{x.s}</span></span>
                <ArrowRight className="h-4 w-4 text-accent transition group-hover:translate-x-1" />
              </Link>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}

export default function Dashboard() {
  return <RequireChart>{(chart, profile) => <DashboardBody chart={chart} profile={profile} />}</RequireChart>;
}
