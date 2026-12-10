'use client';

import clsx from 'clsx';
import { Ban, CheckCircle2, Clock3, Info, Moon, Sun } from 'lucide-react';
import DayTimeline, { CHOG_COLOR, fmt12, isGood, useNowHour, windowStatus } from '@/components/DayTimeline';
import Term from '@/components/Term';
import { Card, CardTitle, PageHeader, Skeleton } from '@/components/ui';
import { useAstro, useResource } from '@/lib/data';
import { useLanguage } from '@/lib/i18n';
import { timingByName } from '@/lib/astro';
import type { Choghadiya, TimingData } from '@/lib/types';

const PANCHANG_HELP: Record<string, string> = {
  Vāra: 'The weekday and its ruling planet.',
  Tithi: 'The lunar day (1–30), counted from the New or Full Moon.',
  Nakshatra: 'The star group the Moon is passing through.',
  Yoga: 'A combined Sun–Moon measure, one of 27.',
  Karana: 'Half of a tithi; 11 kinds in total.',
};

const CHOG_MEANING: Record<string, string> = {
  Amrit: 'Nectar: excellent for everything',
  Shubh: 'Auspicious: ceremonies, learning',
  Labh: 'Gain: business, buying, trade',
  Char: 'Moving: travel and change',
  Udveg: 'Anxiety: government work only',
  Rog: 'Illness: avoid new starts',
  Kaal: 'Loss: avoid new starts',
};

function ChogList({ items, now }: { items: Choghadiya[]; now: number | null }) {
  return (
    <ul className="space-y-1.5">
      {items.map((c) => {
        const st = c.date_offset ? 'later' : windowStatus(c, now);
        return (
          <li key={`${c.period}-${c.start}`}
            className={clsx('flex items-center gap-3 rounded-xl px-3 py-2 text-sm', st === 'now' ? 'bg-accent/[0.1] ring-1 ring-accent/30' : 'bg-surface2/50', st === 'past' && 'opacity-45')}>
            <span className={clsx('h-2.5 w-2.5 shrink-0 rounded-full', CHOG_COLOR[c.quality])} />
            <span className="w-14 font-semibold">{c.name}</span>
            <span className="hidden flex-1 truncate text-xs text-faint sm:block">{CHOG_MEANING[c.name] ?? ''}</span>
            <span className="ml-auto whitespace-nowrap tabular-nums text-muted">
              {fmt12(c.start)} – {fmt12(c.end)}{c.date_offset ? ' +1' : ''}
            </span>
            {st === 'now' && <span className="text-[10px] font-bold uppercase text-accent">Now</span>}
          </li>
        );
      })}
    </ul>
  );
}

export default function TimingPage() {
  const { t } = useLanguage();
  const { profiles } = useAstro();
  const { data, error } = useResource<TimingData>('/timing/daily');
  const now = useNowHour(data?.timezone);
  const place = profiles.find((p) => p.label === 'Me')?.birth_city ?? profiles[0]?.birth_city;
  const dateLabel = data ? new Date(`${data.date}T12:00:00`).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : '';

  return (
    <>
      <PageHeader eyebrow={t('Day timing')}
        title="The best and worst hours today"
        description={<>
          Traditional Vedic timing splits each day into windows. Use a <Term id="muhurat">muhurat</Term> to start something important,
          and keep big decisions out of the windows to avoid.
        </>} />

      {error && <Card><p className="text-sm text-coral">{error}</p></Card>}

      <Card>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-xl">{dateLabel || <Skeleton className="h-6 w-56" />}</h2>
          {data && <p className="text-sm text-faint">{place ? `For ${place}` : data.timezone} · {Math.floor(data.daylight_minutes / 60)}h {data.daylight_minutes % 60}m of daylight</p>}
        </div>
        {!data ? <Skeleton className="mt-6 h-20" /> : (
          <>
            <DayTimeline data={data} />
            <div className="mt-4 flex flex-wrap gap-4 text-xs text-muted">
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-sage" /> Good time</span>
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-coral" /> Best avoided</span>
              <span className="flex items-center gap-1.5"><span className="h-1.5 w-4 rounded-full bg-accent/70" /> Thin strip: <Term id="muhurat">Choghadiya</Term></span>
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-px bg-ink" /> Now (local time there)</span>
            </div>
          </>
        )}
      </Card>

      {data?.panchang && (
        <Card className="mt-5">
          <CardTitle title={<>Today’s <Term id="panchang">panchang</Term></>} hint="The five parts of the Vedic almanac, taken at local sunrise." />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {Object.entries({ Vāra: data.panchang.weekday, Tithi: data.panchang.tithi, Nakshatra: data.panchang.nakshatra, Yoga: data.panchang.yoga, Karana: data.panchang.karana })
              .map(([label, value]) => (
                <div key={label} className="rounded-xl border border-line/[0.08] bg-surface2/50 p-3.5">
                  <p className="eyebrow">{label}</p>
                  <p className="mt-1 font-display text-lg leading-tight">{value}</p>
                  <p className="mt-1 text-xs leading-snug text-faint">{PANCHANG_HELP[label]}</p>
                </div>
              ))}
          </div>
        </Card>
      )}

      {data && (
        <div className="mt-5 grid gap-5 md:grid-cols-2">
          {[...data.windows].sort((a, b) => Number(isGood(b)) - Number(isGood(a))).map((w) => {
            const info = timingByName(w.name);
            const good = isGood(w);
            const st = windowStatus(w, now);
            return (
              <Card key={w.name} className={clsx(good ? 'border-sage/25' : 'border-coral/25')}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className={clsx('text-xs font-bold uppercase tracking-wider', good ? 'text-sage' : 'text-coral')}>
                      {good ? 'Good time' : 'Best avoided'}
                    </p>
                    <h3 className="mt-1 font-display text-2xl">{w.name}</h3>
                  </div>
                  <span className={clsx('chip', st === 'now' && (good ? 'border-sage/40 text-sage' : 'border-coral/40 text-coral'))}>
                    <Clock3 className="h-3.5 w-3.5" /> {st === 'now' ? 'Now' : st === 'past' ? 'Passed' : 'Later today'}
                  </span>
                </div>
                <p className="mt-2 font-display text-3xl tabular-nums">{fmt12(w.start)} <span className="text-faint">–</span> {fmt12(w.end)}</p>
                <p className="mt-3 text-sm leading-relaxed text-muted">{info?.plain ?? w.description}</p>
                {(info?.goodFor || info?.avoid) && (
                  <ul className="mt-4 space-y-1.5">
                    {(info.goodFor ?? info.avoid ?? []).map((x) => (
                      <li key={x} className="flex items-center gap-2 text-sm">
                        {good ? <CheckCircle2 className="h-4 w-4 text-sage" /> : <Ban className="h-4 w-4 text-coral" />}
                        {good ? x : `Avoid: ${x.toLowerCase()}`}
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {data?.choghadiya?.length ? (
        <Card className="mt-5">
          <CardTitle title="Choghadiya: every hour and a half, rated"
            hint="Green is good, amber is mixed, coral is best avoided. Handy for picking a time for errands, travel or purchases." />
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <p className="mb-2 flex items-center gap-2 text-sm font-semibold"><Sun className="h-4 w-4 text-accent" /> Daytime</p>
              <ChogList items={data.choghadiya.filter((c) => c.period === 'Day')} now={now} />
            </div>
            <div>
              <p className="mb-2 flex items-center gap-2 text-sm font-semibold"><Moon className="h-4 w-4 text-lavender" /> Night</p>
              <ChogList items={data.choghadiya.filter((c) => c.period === 'Night')} now={now} />
            </div>
          </div>
        </Card>
      ) : null}

      {data && (
        <Card className="mt-5 bg-surface2/60">
          <p className="flex items-center gap-2 font-semibold"><Info className="h-4 w-4 text-sky" /> How these times are worked out</p>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Calculated for {place ?? 'your saved place'} using real sunrise and sunset. {data.method} {data.approximate ? 'Some times are approximate for this location.' : ''}
          </p>
          {data.notice && <p className="mt-2 text-xs text-faint">{data.notice}</p>}
        </Card>
      )}
    </>
  );
}
