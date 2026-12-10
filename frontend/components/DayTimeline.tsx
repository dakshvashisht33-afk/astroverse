'use client';

import { useEffect, useState } from 'react';
import clsx from 'clsx';
import type { Choghadiya, TimingData, TimingWindow } from '@/lib/types';

/** "7:07 AM" or "19:07" → hours as a number (7.12). */
export const toH = (t: string) => {
  const m = t.trim().match(/^(\d{1,2}):(\d{2})(?::\d{2})?\s*(AM|PM)?$/i);
  if (!m) return NaN;
  let h = Number(m[1]) % (m[3] ? 12 : 24);
  if (m[3]?.toUpperCase() === 'PM') h += 12;
  return h + Number(m[2]) / 60;
};

/** Hours as a number → "7:07 am". */
export const fmtH = (h: number) => {
  const hh = Math.floor(((h % 24) + 24) % 24);
  const mm = Math.round((h - Math.floor(h)) * 60) % 60;
  return `${((hh + 11) % 12) + 1}:${String(mm).padStart(2, '0')} ${hh >= 12 ? 'pm' : 'am'}`;
};
export const fmt12 = (t: string) => { const h = toH(t); return Number.isNaN(h) ? t : fmtH(h); };

/** Current hour (as a number) in the given timezone, updated every minute. null until mounted. */
export function useNowHour(timeZone?: string) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => {
      try {
        const parts = new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
          .formatToParts(new Date());
        const get = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0);
        setNow(get('hour') + get('minute') / 60);
      } catch {
        const d = new Date(); setNow(d.getHours() + d.getMinutes() / 60);
      }
    };
    tick();
    const id = setInterval(tick, 60_000);
    return () => clearInterval(id);
  }, [timeZone]);
  return now;
}

export const isGood = (w: TimingWindow) => w.type === 'favorable' || w.type === 'auspicious';

export const windowStatus = (w: { start: string; end: string }, now: number | null) => {
  if (now === null) return 'later';
  const s = toH(w.start), e = toH(w.end);
  if (now >= e) return 'past';
  if (now >= s) return 'now';
  return 'later';
};

export const CHOG_COLOR: Record<Choghadiya['quality'], string> = {
  favorable: 'bg-sage', mixed: 'bg-accent', unfavorable: 'bg-coral',
};

/** Sunrise-to-sunset bar: good (green) and avoid (coral) windows, Choghadiya strip and a "now" marker. */
export default function DayTimeline({ data, compact }: { data: TimingData; compact?: boolean }) {
  const now = useNowHour(data.timezone);
  const START = toH(data.solar_events.sunrise);
  const END = toH(data.solar_events.sunset);
  const ok = !Number.isNaN(START) && !Number.isNaN(END) && END > START;
  if (!ok) return null;
  const pct = (h: number) => ((Math.min(Math.max(h, START), END) - START) / (END - START)) * 100;
  const ticks = Array.from({ length: 24 }, (_, i) => i).filter((h) => h > START + 0.4 && h < END - 0.4 && h % 2 === 0);
  const dayChog = (data.choghadiya ?? []).filter((c) => c.period === 'Day');

  return (
    <div className={clsx(compact ? 'pt-6' : 'pt-8')}>
      <div className="relative">
        <div className={clsx('relative rounded-full bg-gradient-to-r from-sky/10 via-accent/15 to-lavender/10', compact ? 'h-3' : 'h-4')}>
          {data.windows.map((w) => {
            const l = pct(toH(w.start)), r = pct(toH(w.end));
            return (
              <div key={w.name} title={`${w.name}: ${fmt12(w.start)} – ${fmt12(w.end)}`}
                className={clsx('absolute inset-y-0 rounded-full ring-2 ring-bg', isGood(w) ? 'bg-sage' : 'bg-coral')}
                style={{ left: `${l}%`, width: `${Math.max(r - l, 0.8)}%` }} />
            );
          })}
        </div>
        {!compact && dayChog.length > 0 && (
          <div className="mt-2 flex h-1.5 gap-px overflow-hidden rounded-full" aria-hidden>
            {dayChog.map((c) => (
              <div key={c.start} className={clsx('h-full opacity-60', CHOG_COLOR[c.quality])}
                style={{ width: `${pct(toH(c.end)) - pct(toH(c.start))}%` }} title={`${c.name} ${fmt12(c.start)}–${fmt12(c.end)}`} />
            ))}
          </div>
        )}
        {now !== null && now >= START && now <= END && (
          <div className="absolute -top-7 bottom-[-6px] flex -translate-x-1/2 flex-col items-center" style={{ left: `${pct(now)}%` }}>
            <span className="rounded-md bg-ink px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-bg">Now</span>
            <span className="w-px flex-1 bg-ink" />
          </div>
        )}
      </div>
      <div className="relative mt-2 h-4 text-[11px] text-faint">
        <span className="absolute left-0">☀ {fmt12(data.solar_events.sunrise)}</span>
        {ticks.map((h) => (
          <span key={h} className="absolute hidden -translate-x-1/2 sm:inline" style={{ left: `${pct(h)}%` }}>
            {h === 12 ? 'noon' : `${((h + 11) % 12) + 1}${h < 12 ? 'am' : 'pm'}`}
          </span>
        ))}
        <span className="absolute right-0">{fmt12(data.solar_events.sunset)} ☾</span>
      </div>
    </div>
  );
}
