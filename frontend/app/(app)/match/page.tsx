'use client';

import { useState } from 'react';
import clsx from 'clsx';
import { HeartHandshake, Loader2 } from 'lucide-react';
import RequireChart from '@/components/RequireChart';
import Term from '@/components/Term';
import CitySearch, { type Place } from '@/components/CitySearch';
import { Card, CardTitle, PageHeader, Segmented } from '@/components/ui';
import api, { errorMessage, isUnauthorized } from '@/lib/api';
import { useAstro } from '@/lib/data';
import { useLanguage } from '@/lib/i18n';
import { SIGNS } from '@/lib/astro';
import type { BirthProfile } from '@/lib/types';

/* eslint-disable @typescript-eslint/no-explicit-any */

const KOOTA_PLAIN: Record<string, string> = {
  Varna: 'Spiritual and working temperament',
  Vashya: 'Mutual attraction and influence',
  'Tara (Dina)': 'Health and wellbeing together',
  Yoni: 'Physical and intimate compatibility',
  'Graha Maitri': 'Friendship and mental wavelength',
  Gana: 'Basic nature and temperament',
  'Bhakoot (Rashi)': 'Family welfare, finances and love',
  Nadi: 'Health and children (the most weighted)',
};

const LORDS = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'];
const FRIENDS: Record<string, string[]> = { Sun: ['Moon', 'Mars', 'Jupiter'], Moon: ['Sun', 'Mercury'], Mars: ['Sun', 'Moon', 'Jupiter'], Mercury: ['Sun', 'Venus'], Jupiter: ['Sun', 'Moon', 'Mars'], Venus: ['Mercury', 'Saturn'], Saturn: ['Mercury', 'Venus'] };
const ENEMIES: Record<string, string[]> = { Sun: ['Venus', 'Saturn'], Moon: [], Mars: ['Mercury'], Mercury: ['Moon'], Jupiter: ['Mercury', 'Venus'], Venus: ['Sun', 'Moon'], Saturn: ['Sun', 'Moon', 'Mars'] };

function verdict(score: number) {
  if (score >= 28) return { label: 'Excellent match', cls: 'text-sage' };
  if (score >= 22) return { label: 'Very good match', cls: 'text-sage' };
  if (score >= 18) return { label: 'Acceptable match', cls: 'text-accent' };
  return { label: 'Below the traditional threshold', cls: 'text-coral' };
}

function ScoreRing({ score, max }: { score: number; max: number }) {
  const r = 52, c = 2 * Math.PI * r, f = Math.min(score / max, 1);
  const color = score >= 22 ? 'rgb(var(--sage))' : score >= 18 ? 'rgb(var(--accent))' : 'rgb(var(--coral))';
  return (
    <svg viewBox="0 0 120 120" className="h-36 w-36 shrink-0" role="img" aria-label={`${score} out of ${max}`}>
      <circle cx="60" cy="60" r={r} fill="none" stroke="rgb(var(--line))" strokeOpacity="0.1" strokeWidth="10" />
      <circle cx="60" cy="60" r={r} fill="none" stroke={color} strokeWidth="10" strokeLinecap="round"
        strokeDasharray={`${Math.round(c * f * 100) / 100} ${Math.round(c * 100) / 100}`} transform="rotate(-90 60 60)" />
      <text x="60" y="58" textAnchor="middle" fontSize="30" fontFamily="var(--font-display)" fill="rgb(var(--ink))">{score}</text>
      <text x="60" y="78" textAnchor="middle" fontSize="11" fill="rgb(var(--faint))">out of {max}</text>
    </svg>
  );
}

function Result({ result }: { result: any }) {
  const v = verdict(result.score);
  const people = Object.values(result.people) as any[];
  const mangal = result.mangal_screening;
  const flagged = (x: Record<string, boolean>) => Object.entries(x).filter(([, on]) => on).map(([k]) => k);
  return (
    <div className="mt-5 space-y-5 animate-fade-up">
      <Card>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <ScoreRing score={result.score} max={result.max_score} />
          <div>
            <p className="eyebrow"><Term id="ashtakoota">Guna milan</Term> score</p>
            <p className={clsx('mt-1 font-display text-3xl', v.cls)}>{v.label}</p>
            <p className="mt-2 text-sm text-muted">{result.threshold_note}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {people.map((p) => (
                <span key={p.name} className="chip">{p.name}: Moon in {p.moon_sign} · {p.nakshatra} {p.pada ? `(pada ${p.pada})` : ''}</span>
              ))}
            </div>
          </div>
        </div>
      </Card>

      <Card>
        <CardTitle title="The eight kootas" hint="Each part of the 36 points looks at a different side of the relationship." />
        <ul className="grid gap-3 md:grid-cols-2">
          {result.kootas.map((k: any) => {
            const pct = k.max ? k.score / k.max : 0;
            return (
              <li key={k.name} className="rounded-xl border border-line/[0.08] bg-surface2/40 p-4">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="font-semibold">{k.name}</p>
                  <p className="tabular-nums"><span className="font-display text-xl">{k.score}</span><span className="text-sm text-faint"> / {k.max}</span></p>
                </div>
                <p className="text-xs text-faint">{KOOTA_PLAIN[k.name] ?? ''}</p>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line/[0.08]">
                  <div className={clsx('h-full rounded-full', pct >= 0.66 ? 'bg-sage' : pct > 0 ? 'bg-accent' : 'bg-coral')} style={{ width: `${Math.max(pct * 100, 3)}%` }} />
                </div>
                <p className="mt-2 text-xs leading-relaxed text-muted">{k.detail}</p>
              </li>
            );
          })}
        </ul>
        {result.exceptions?.length ? (
          <div className="mt-4 rounded-xl bg-sage/[0.07] p-3 text-sm text-muted">
            <p className="font-semibold text-ink">Traditional exceptions that apply</p>
            <ul className="mt-1 list-disc pl-5">{result.exceptions.map((e: any, i: number) => <li key={i}>{typeof e === 'string' ? e : e.detail ?? JSON.stringify(e)}</li>)}</ul>
          </div>
        ) : null}
      </Card>

      {mangal && (
        <Card>
          <CardTitle title={<><Term id="dosha">Mangal dosha</Term> check</>} hint="Traditionally it matters most when only one partner has it." />
          <div className="grid gap-3 sm:grid-cols-2">
            {(['partner_a', 'partner_b'] as const).map((key, i) => {
              const f = flagged(mangal[key] ?? {});
              return (
                <div key={key} className={clsx('rounded-xl border p-4', f.length ? 'border-coral/30 bg-coral/[0.05]' : 'border-sage/25 bg-sage/[0.05]')}>
                  <p className="font-semibold">{people[i]?.name}</p>
                  <p className={clsx('text-sm', f.length ? 'text-coral' : 'text-sage')}>{f.length ? `Flagged counting from ${f.join(', ')}` : 'Not flagged'}</p>
                </div>
              );
            })}
          </div>
          <p className="mt-3 text-xs text-faint">{mangal.method}</p>
        </Card>
      )}
      <p className="text-xs leading-relaxed text-faint">{result.method} {result.notice}</p>
    </div>
  );
}

function MoonSignCheck() {
  const [a, setA] = useState(0);
  const [b, setB] = useState(0);
  const dist = ((b - a + 12) % 12) + 1;
  const bhakoot = [2, 5, 6, 8, 9, 12].includes(dist);
  const la = LORDS[a], lb = LORDS[b];
  const rel = la === lb ? 'Same ruling planet'
    : FRIENDS[la]?.includes(lb) && FRIENDS[lb]?.includes(la) ? 'Natural friends'
    : ENEMIES[la]?.includes(lb) && ENEMIES[lb]?.includes(la) ? 'Natural enemies' : 'Mixed / neutral';
  return (
    <Card className="mt-5">
      <CardTitle title="Only know the Moon signs?" hint="A quick traditional indicator. It is not the full 36-point match." />
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm font-medium">First person’s Moon sign
          <select className="field mt-1.5" value={a} onChange={(e) => setA(Number(e.target.value))}>{SIGNS.map((s, i) => <option key={s.id} value={i}>{s.name}</option>)}</select>
        </label>
        <label className="text-sm font-medium">Second person’s Moon sign
          <select className="field mt-1.5" value={b} onChange={(e) => setB(Number(e.target.value))}>{SIGNS.map((s, i) => <option key={s.id} value={i}>{s.name}</option>)}</select>
        </label>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl bg-surface2/50 p-4">
          <p className="eyebrow">Sign distance (bhakoot)</p>
          <p className={clsx('mt-1 font-semibold', bhakoot ? 'text-coral' : 'text-sage')}>{bhakoot ? 'Traditionally flagged' : 'Not flagged'}</p>
          <p className="mt-1 text-xs text-faint">{dist} signs apart. Schools differ on exceptions.</p>
        </div>
        <div className="rounded-xl bg-surface2/50 p-4">
          <p className="eyebrow">Ruling planets</p>
          <p className="mt-1 font-semibold">{la} & {lb}: {rel}</p>
          <p className="mt-1 text-xs text-faint">Classical natural relationships only.</p>
        </div>
      </div>
    </Card>
  );
}

function Match({ profile }: { profile: BirthProfile }) {
  const { t } = useLanguage();
  const { profiles, signOut } = useAstro();
  const others = profiles.filter((p) => p.id !== profile.id);
  const [source, setSource] = useState<'saved' | 'new'>(others.length ? 'saved' : 'new');
  const [savedId, setSavedId] = useState(others[0]?.id ?? '');
  const [form, setForm] = useState({ name: '', dob: '', tob: '', unknown: false });
  const [place, setPlace] = useState<Place | null>(null);
  const [order, setOrder] = useState<'a_bride_b_groom' | 'b_bride_a_groom'>('a_bride_b_groom');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<any>(null);

  const saved = others.find((p) => p.id === savedId);
  const ready = source === 'saved' ? !!saved : !!(form.name.trim() && form.dob && (form.unknown || form.tob) && place);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!ready) return;
    setBusy(true); setError(''); setResult(null);
    const partner = source === 'saved' && saved
      ? { full_name: saved.label, dob: saved.dob, tob: saved.tob.slice(0, 5), timezone: saved.timezone, latitude: saved.latitude, longitude: saved.longitude, time_unknown: saved.tob_unknown }
      : { full_name: form.name.trim(), dob: form.dob, tob: form.unknown ? '12:00' : form.tob, timezone: place!.tz, latitude: place!.lat, longitude: place!.lon, time_unknown: form.unknown };
    try {
      const res = await api.post(`/compatibility/${profile.id}`, { scoring_order: order, partner });
      setResult(res.data);
    } catch (err) {
      if (isUnauthorized(err)) signOut();
      else setError(errorMessage(err, 'Could not calculate this match.'));
    } finally { setBusy(false); }
  }

  return (
    <>
      <PageHeader eyebrow={t('Match')} title="Kundli matching"
        description={<>
          Compare {profile.label}’s chart with someone else’s using the traditional 36-point <Term id="ashtakoota">Ashtakoota (guna milan)</Term> method,
          plus a Mangal dosha check.
        </>} />

      <Card as="div">
        <form onSubmit={submit} className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-display text-xl">Who are we comparing with?</p>
            {others.length > 0 && (
              <Segmented label="Partner source" value={source} onChange={setSource}
                options={[{ value: 'saved', label: 'Someone saved' }, { value: 'new', label: 'Someone new' }]} />
            )}
          </div>

          {source === 'saved' ? (
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {others.map((p) => (
                <button key={p.id} type="button" onClick={() => setSavedId(p.id)} aria-pressed={p.id === savedId}
                  className={clsx('rounded-xl border p-3 text-left transition', p.id === savedId ? 'border-accent bg-accent/[0.08]' : 'border-line/[0.1] hover:border-line/[0.25]')}>
                  <span className="block font-semibold">{p.label}</span>
                  <span className="block text-xs text-faint">{p.dob} · {p.birth_city}</span>
                </button>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <label className="block"><span className="mb-1.5 block text-sm font-medium">Their name</span>
                  <input className="field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Name" /></label>
                <label className="block"><span className="mb-1.5 block text-sm font-medium">Date of birth</span>
                  <input type="date" className="field" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} /></label>
                <label className="block"><span className="mb-1.5 block text-sm font-medium">Time of birth</span>
                  <input type="time" className="field disabled:opacity-40" disabled={form.unknown} value={form.tob} onChange={(e) => setForm({ ...form, tob: e.target.value })} /></label>
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" className="h-4 w-4 accent-[rgb(var(--accent))]" checked={form.unknown} onChange={(e) => setForm({ ...form, unknown: e.target.checked })} />
                Birth time unknown (midday is used, which can change the result)
              </label>
              <CitySearch value={place} onChange={setPlace} label="Their birth city" />
            </div>
          )}

          <div className="flex flex-col gap-3 border-t border-line/[0.08] pt-5 sm:flex-row sm:items-end sm:justify-between">
            <label className="block text-sm font-medium">Traditional scoring order
              <select className="field mt-1.5" value={order} onChange={(e) => setOrder(e.target.value as typeof order)}>
                <option value="a_bride_b_groom">{profile.label} as bride · partner as groom</option>
                <option value="b_bride_a_groom">{profile.label} as groom · partner as bride</option>
              </select>
            </label>
            <button className="btn-primary" disabled={!ready || busy}>
              {busy ? <><Loader2 className="h-4 w-4 animate-spin" /> Calculating…</> : <><HeartHandshake className="h-4 w-4" /> Compare charts</>}
            </button>
          </div>
          {error && <p role="alert" className="rounded-xl bg-coral/[0.08] p-3 text-sm text-coral">{error}</p>}
        </form>
      </Card>

      {result && <Result result={result} />}
      <MoonSignCheck />
    </>
  );
}

export default function MatchPage() {
  return <RequireChart>{(_c, profile) => <Match profile={profile} />}</RequireChart>;
}
