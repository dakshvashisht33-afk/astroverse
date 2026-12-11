'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import clsx from 'clsx';
import { ArrowLeft, ArrowRight, Check, Clock, Globe2, Loader2, MapPin, User } from 'lucide-react';
import api, { errorMessage, isUnauthorized } from '@/lib/api';
import { useAstro, useRequireLogin } from '@/lib/data';
import { useLanguage } from '@/lib/i18n';
import CitySearch, { type Place } from '@/components/CitySearch';
import Logo from '@/components/Logo';
import Starfield from '@/components/Starfield';
import { Notice } from '@/components/ui';

const STEPS = [
  { title: 'Who is this chart for?', icon: User },
  { title: 'When were you born?', icon: Clock },
  { title: 'Where were you born?', icon: MapPin },
  { title: 'Check & create', icon: Check },
];

const WHY = [
  'Your name is only used to label the chart. You can make charts for friends and family too.',
  'The date places the Sun, Moon and planets. The time sets your rising sign (lagna) and houses, which change every ~2 hours, and the start of your dasha timeline.',
  'Your birthplace tells us which part of the sky was overhead, and the local time zone at the moment you were born.',
  'You can add more people later from the menu in the top-right corner.',
];

const SYSTEMS = [
  { value: 'both', title: 'Both (recommended)', text: 'Vedic charts and timing, plus the Western view in Expert tools.' },
  { value: 'vedic', title: 'Vedic', text: 'Moon sign, kundli, dashas and muhurat.' },
  { value: 'western', title: 'Western', text: 'Sun sign and personality first.' },
];

const RELATIONS = ['Me', 'Partner', 'Child', 'Parent', 'Friend', 'Other'];

export default function Onboarding() {
  const router = useRouter();
  const { reload, profiles, signOut, status } = useAstro();
  const { language } = useLanguage();
  const allowed = useRequireLogin();
  const hasRealProfiles = profiles.length > 0;
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [slow, setSlow] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [who, setWho] = useState({ full_name: '', relation: '', gender: '', preferred_system: 'both' });
  const relation = who.relation || (hasRealProfiles ? 'Partner' : 'Me');
  const [when, setWhen] = useState({ dob: '', tob: '', tob_unknown: false });
  const [city, setCity] = useState<Place | null>(null);
  const [manual, setManual] = useState(false);
  const [manualCity, setManualCity] = useState({ name: '', lat: '', lon: '', tz: Intl.DateTimeFormat().resolvedOptions().timeZone });

  const label = relation === 'Me' ? (who.full_name.trim().split(' ')[0] || 'Me') : `${who.full_name.trim() || relation}`;

  const place = manual
    ? { name: manualCity.name, lat: Number(manualCity.lat), lon: Number(manualCity.lon), tz: manualCity.tz }
    : city;

  const valid = [
    who.full_name.trim().length > 0,
    !!when.dob && (when.tob_unknown || !!when.tob),
    !!place && !!place.name && Number.isFinite(place.lat) && Number.isFinite(place.lon) && !!place.tz
      && Math.abs(place.lat) <= 90 && Math.abs(place.lon) <= 180,
    true,
  ];

  const submit = async () => {
    if (!place) return;
    setSubmitting(true);
    setError(null);
    const slowTimer = window.setTimeout(() => setSlow(true), 6000);
    try {
      await api.post('/profile/onboard', {
        profile_data: {
          full_name: who.full_name.trim(),
          ...(who.gender ? { gender: who.gender } : {}),
          language_preference: language,
          preferred_system: who.preferred_system,
        },
        birth_data: {
          label,
          dob: when.dob,
          // Unknown time: noon is the standard fallback, and Rising sign / houses are flagged as approximate.
          tob: when.tob_unknown ? '12:00' : when.tob,
          tob_unknown: when.tob_unknown,
          birth_city: place.name,
          latitude: place.lat,
          longitude: place.lon,
          timezone: place.tz,
        },
      });
      reload();
      router.push('/dashboard');
    } catch (err) {
      if (isUnauthorized(err)) { signOut(); return; }
      // A slow server may still have saved the chart: check before asking to retry, so there are no duplicates.
      try {
        const { data } = await api.get<{ dob: string; label: string }[]>('/profile/birth-profiles');
        if (data.some((p) => p.dob === when.dob && p.label === label)) { reload(); router.push('/dashboard'); return; }
      } catch { /* fall through to the error */ }
      setError(errorMessage(err, 'We couldn’t save your details. Please try again.'));
    } finally {
      window.clearTimeout(slowTimer);
      setSlow(false);
      setSubmitting(false);
    }
  };

  const StepIcon = STEPS[step].icon;
  if (!allowed || status === 'loading') return <div className="grid min-h-screen place-items-center"><Loader2 className="h-6 w-6 animate-spin text-accent" /></div>;

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_40%_at_80%_0%,rgb(var(--lavender)/0.14),transparent),radial-gradient(40%_40%_at_0%_100%,rgb(var(--accent)/0.10),transparent)]" />
      <Starfield className="opacity-40" />

      <header className="relative z-10 mx-auto flex max-w-5xl items-center justify-between px-5 py-5">
        <Logo />
        <Link href={hasRealProfiles ? '/dashboard' : '/'} className="text-sm font-medium text-muted hover:text-ink">Cancel</Link>
      </header>

      <div className="relative z-10 mx-auto grid max-w-5xl gap-8 px-5 pb-16 pt-4 lg:grid-cols-[1fr_300px]">
        <div className="card overflow-hidden p-0">
          {/* Progress */}
          <ol className="flex border-b border-line/[0.08]" aria-label="Progress">
            {STEPS.map((s, i) => (
              <li key={s.title} className="flex-1">
                <button disabled={i > step && !valid.slice(0, i).every(Boolean)} onClick={() => setStep(i)}
                  aria-current={i === step ? 'step' : undefined}
                  className={clsx('flex w-full flex-col items-start gap-1 px-4 py-3 text-left transition disabled:cursor-not-allowed',
                    i === step ? 'bg-accent/[0.08]' : 'hover:bg-line/[0.04]')}>
                  <span className={clsx('h-1 w-full rounded-full', i <= step ? 'bg-accent' : 'bg-line/[0.1]')} />
                  <span className={clsx('hidden text-xs font-medium sm:block', i === step ? 'text-ink' : 'text-faint')}>
                    {i + 1}. {['About', 'Date & time', 'Place', 'Review'][i]}
                  </span>
                </button>
              </li>
            ))}
          </ol>

          <div className="p-6 sm:p-8">
            <div className="mb-6 flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-accent/10 text-accent"><StepIcon className="h-5 w-5" /></span>
              <div>
                <p className="eyebrow">Step {step + 1} of {STEPS.length}</p>
                <h1 className="h-display text-2xl sm:text-3xl">{STEPS[step].title}</h1>
              </div>
            </div>

            {step === 0 && (
              <div className="space-y-6">
                <div>
                  <span className="mb-2 block text-sm font-medium">This chart is for</span>
                  <div className="flex flex-wrap gap-2">
                    {RELATIONS.map((r) => (
                      <button key={r} type="button" onClick={() => setWho({ ...who, relation: r })}
                        className={clsx('rounded-full border px-3.5 py-1.5 text-sm font-medium transition',
                          relation === r ? 'border-accent bg-accent/15 text-ink' : 'border-line/[0.12] text-muted hover:text-ink')}>
                        {r === 'Me' ? 'Myself' : r}
                      </button>
                    ))}
                  </div>
                </div>
                <label className="block">
                  <span className="mb-1.5 block text-sm font-medium">{relation === 'Me' ? 'Your name' : 'Their name'}</span>
                  <input className="field" autoFocus value={who.full_name} placeholder="e.g. Priya Sharma"
                    onChange={(e) => setWho({ ...who, full_name: e.target.value })} />
                </label>
                <label className="block max-w-xs">
                  <span className="mb-1.5 block text-sm font-medium">Gender <span className="font-normal text-faint">(optional)</span></span>
                  <select className="field" value={who.gender} onChange={(e) => setWho({ ...who, gender: e.target.value })}>
                    <option value="">Prefer not to say</option>
                    <option value="female">Female</option>
                    <option value="male">Male</option>
                    <option value="non-binary">Non-binary</option>
                  </select>
                </label>
                <fieldset>
                  <legend className="mb-2 text-sm font-medium">Which style of astrology?</legend>
                  <div className="grid gap-2 sm:grid-cols-3">
                    {SYSTEMS.map((s) => (
                      <button key={s.value} type="button" onClick={() => setWho({ ...who, preferred_system: s.value })}
                        className={clsx('rounded-xl border p-3.5 text-left transition',
                          who.preferred_system === s.value ? 'border-accent bg-accent/[0.08]' : 'border-line/[0.12] hover:border-line/[0.25]')}>
                        <span className="block text-sm font-semibold">{s.title}</span>
                        <span className="mt-1 block text-xs text-muted">{s.text}</span>
                      </button>
                    ))}
                  </div>
                </fieldset>
              </div>
            )}

            {step === 1 && (
              <div className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-medium">Date of birth</span>
                    <input type="date" className="field" value={when.dob} max={new Date().toISOString().slice(0, 10)}
                      onChange={(e) => setWhen({ ...when, dob: e.target.value })} />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-medium">Time of birth</span>
                    <input type="time" className="field disabled:opacity-40" value={when.tob} disabled={when.tob_unknown}
                      onChange={(e) => setWhen({ ...when, tob: e.target.value })} />
                  </label>
                </div>
                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-line/[0.1] p-4">
                  <input type="checkbox" className="mt-0.5 h-4 w-4 accent-[rgb(var(--accent))]" checked={when.tob_unknown}
                    onChange={(e) => setWhen({ ...when, tob_unknown: e.target.checked })} />
                  <span>
                    <span className="block text-sm font-semibold">I don’t know the exact time</span>
                    <span className="mt-0.5 block text-sm text-muted">
                      No problem. We’ll use midday. Your Sun and planet signs will still be right, but your Rising sign and
                      houses will be approximate. Tip: birth certificates often list the time.
                    </span>
                  </span>
                </label>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                {!manual ? (
                  <>
                    <CitySearch value={city} onChange={setCity} autoFocus />
                    <button type="button" onClick={() => setManual(true)} className="text-sm font-semibold text-accent">
                      Can’t find it? Enter coordinates by hand
                    </button>
                  </>
                ) : (
                  <>
                    <Notice title="Entering a place by hand">
                      Search your town on a map app to copy its latitude and longitude (e.g. 28.61, 77.21). South and west are negative numbers.
                    </Notice>
                    <label className="block">
                      <span className="mb-1.5 block text-sm font-medium">Town or city</span>
                      <input className="field" value={manualCity.name} onChange={(e) => setManualCity({ ...manualCity, name: e.target.value })} />
                    </label>
                    <div className="grid gap-4 sm:grid-cols-3">
                      <label className="block">
                        <span className="mb-1.5 block text-sm font-medium">Latitude</span>
                        <input className="field" inputMode="decimal" value={manualCity.lat} placeholder="28.61" onChange={(e) => setManualCity({ ...manualCity, lat: e.target.value })} />
                      </label>
                      <label className="block">
                        <span className="mb-1.5 block text-sm font-medium">Longitude</span>
                        <input className="field" inputMode="decimal" value={manualCity.lon} placeholder="77.21" onChange={(e) => setManualCity({ ...manualCity, lon: e.target.value })} />
                      </label>
                      <label className="block">
                        <span className="mb-1.5 block text-sm font-medium">Time zone</span>
                        <input className="field" value={manualCity.tz} placeholder="Asia/Kolkata" onChange={(e) => setManualCity({ ...manualCity, tz: e.target.value })} />
                      </label>
                    </div>
                    <button type="button" onClick={() => setManual(false)} className="text-sm font-semibold text-accent">← Back to city search</button>
                  </>
                )}
              </div>
            )}

            {step === 3 && place && (
              <div className="space-y-5">
                <dl className="divide-y divide-line/[0.08] rounded-xl border border-line/[0.1]">
                  {[
                    ['Chart name', label, 0],
                    ['Full name', who.full_name, 0],
                    ['Born on', new Date(when.dob + 'T00:00').toLocaleDateString(undefined, { dateStyle: 'long' }), 1],
                    ['At', when.tob_unknown ? 'Time unknown (using midday)' : when.tob, 1],
                    ['In', place.name, 2],
                    ['Time zone', place.tz, 2],
                    ['Style', SYSTEMS.find((s) => s.value === who.preferred_system)?.title, 0],
                  ].map(([k, v, s]) => (
                    <div key={k as string} className="flex items-center gap-4 px-4 py-3 text-sm">
                      <dt className="w-28 shrink-0 text-faint">{k}</dt>
                      <dd className="flex-1 font-medium">{v}</dd>
                      <button onClick={() => setStep(s as number)} className="text-xs font-semibold text-accent">Edit</button>
                    </div>
                  ))}
                </dl>
                {error && (
                  <Notice tone="warn" title="Couldn’t create the chart">{error}</Notice>
                )}
              </div>
            )}

            {submitting && slow && (
              <p role="status" className="mt-6 rounded-xl bg-accent/[0.08] p-3 text-sm text-muted">
                Waking up the AstroVerse server. After a quiet spell this can take up to a minute. Please keep this page open.
              </p>
            )}
            <div className="mt-8 flex items-center justify-between gap-3 border-t border-line/[0.08] pt-6">
              <button onClick={() => setStep((s) => s - 1)} disabled={step === 0} className="btn-ghost disabled:invisible">
                <ArrowLeft className="h-4 w-4" /> Back
              </button>
              {step < 3 ? (
                <button onClick={() => setStep((s) => s + 1)} disabled={!valid[step]} className="btn-primary">
                  Continue <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button onClick={submit} disabled={submitting} className="btn-primary">
                  {submitting ? <><Loader2 className="h-4 w-4 animate-spin" /> Calculating…</> : <>Create chart <ArrowRight className="h-4 w-4" /></>}
                </button>
              )}
            </div>
          </div>
        </div>

        <aside className="space-y-4">
          <div className="card card-pad">
            <p className="eyebrow mb-2 flex items-center gap-1.5"><Globe2 className="h-3.5 w-3.5" /> Why we ask</p>
            <p className="text-sm leading-relaxed text-muted">{WHY[step]}</p>
          </div>
          <div className="card card-pad">
            <p className="eyebrow mb-2">Private by default</p>
            <p className="text-sm leading-relaxed text-muted">Your details are only used to calculate charts for your account. Astro AI never receives your name or exact birth details.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
