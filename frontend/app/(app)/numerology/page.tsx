'use client';

import { useState } from 'react';
import clsx from 'clsx';
import Term from '@/components/Term';
import { Card, CardTitle, PageHeader } from '@/components/ui';
import { useAstro } from '@/lib/data';
import { useLanguage } from '@/lib/i18n';

const MEANING: Record<number, { word: string; planet: string; text: string }> = {
  1: { word: 'The leader', planet: 'Sun', text: 'Independent, driven and original. Likes to start things and go first.' },
  2: { word: 'The peacemaker', planet: 'Moon', text: 'Sensitive, cooperative and diplomatic. Thrives in partnership.' },
  3: { word: 'The communicator', planet: 'Jupiter', text: 'Expressive, creative and sociable. Brings optimism and ideas.' },
  4: { word: 'The builder', planet: 'Rahu', text: 'Practical, steady and hard-working. Builds solid foundations.' },
  5: { word: 'The explorer', planet: 'Mercury', text: 'Curious, adaptable and restless. Loves freedom, travel and variety.' },
  6: { word: 'The nurturer', planet: 'Venus', text: 'Caring, responsible and home-loving. Drawn to beauty and service.' },
  7: { word: 'The seeker', planet: 'Ketu', text: 'Thoughtful, private and spiritual. Looks beneath the surface.' },
  8: { word: 'The achiever', planet: 'Saturn', text: 'Ambitious, disciplined and resilient. Handles power and money.' },
  9: { word: 'The humanitarian', planet: 'Mars', text: 'Compassionate, idealistic and brave. Works for a bigger cause.' },
};

const reduce = (n: number) => { let x = n; while (x > 9) x = String(x).split('').reduce((s, d) => s + Number(d), 0); return x; };
const letterValue = (c: string) => ((c.charCodeAt(0) - 65) % 9) + 1;

function NumberCard({ title, value, how, term }: { title: string; value: number | null; how: string; term?: boolean }) {
  const m = value ? MEANING[value] : null;
  return (
    <Card className="relative overflow-hidden">
      {value && <span aria-hidden className="absolute -right-3 -top-8 font-display text-[150px] leading-none text-accent/[0.08]">{value}</span>}
      <p className="eyebrow">{term ? <Term id="numerology">{title}</Term> : title}</p>
      {m ? (
        <>
          <p className="mt-1 font-display text-5xl text-accent">{value}</p>
          <p className="mt-2 font-display text-xl">{m.word}</p>
          <p className="mt-1 text-sm leading-relaxed text-muted">{m.text}</p>
          <p className="mt-3 text-xs text-faint">Linked planet in Vedic numerology: {m.planet}</p>
        </>
      ) : <p className="mt-3 text-sm text-muted">Fill in the details to see this number.</p>}
      <p className="mt-3 border-t border-line/[0.08] pt-3 text-xs text-faint">{how}</p>
    </Card>
  );
}

export default function NumerologyPage() {
  const { t } = useLanguage();
  const { active } = useAstro();
  const [name, setName] = useState('');
  const [dob, setDob] = useState('');
  const date = dob || active?.dob || '';

  const letters = name.toUpperCase().replace(/[^A-Z]/g, '');
  const nameTotal = letters.split('').reduce((s, c) => s + letterValue(c), 0);
  const nameNum = letters ? reduce(nameTotal) : null;
  const lifePath = date ? reduce(date.replace(/-/g, '').split('').reduce((s, d) => s + Number(d), 0)) : null;
  const birthday = date ? reduce(Number(date.slice(8, 10))) : null;

  return (
    <>
      <PageHeader eyebrow={t('Numerology')} title="Your numbers"
        description="Numerology is a separate tradition from astrology: it reduces a birth date and a name to single digits, each with its own character. It’s quick, fun and a good conversation starter." />

      <Card>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block"><span className="mb-1.5 block text-sm font-medium">Date of birth</span>
            <input type="date" className="field" value={date} onChange={(e) => setDob(e.target.value)} />
            {!dob && active && <span className="mt-1 block text-xs text-faint">Filled in from {active.label}’s chart. Change it to try someone else.</span>}
          </label>
          <label className="block"><span className="mb-1.5 block text-sm font-medium">Full name</span>
            <input className="field" value={name} onChange={(e) => setName(e.target.value)} placeholder="Name as commonly used" />
            <span className="mt-1 block text-xs text-faint">English letters only; other characters are ignored.</span>
          </label>
        </div>
      </Card>

      <div className="mt-5 grid gap-5 md:grid-cols-3">
        <NumberCard title="Life path number" value={lifePath} term how="Add every digit of the birth date, then keep adding until one digit is left. Your life’s main direction." />
        <NumberCard title="Birthday number" value={birthday} how="From the day of the month alone. A natural talent you were born with." />
        <NumberCard title="Name number" value={nameNum} how={letters ? `A=1 … I=9, J=1 … (Pythagorean). Your letters total ${nameTotal}. How others experience you.` : 'A=1 … I=9, J=1 … (Pythagorean). How others experience you.'} />
      </div>

      {letters && (
        <Card className="mt-5">
          <CardTitle title="How your name adds up" />
          <div className="flex flex-wrap gap-1.5">
            {letters.split('').map((c, i) => (
              <span key={i} className="flex w-9 flex-col items-center rounded-lg bg-surface2/60 py-1.5">
                <span className="text-sm font-semibold">{c}</span>
                <span className="text-xs text-accent">{letterValue(c)}</span>
              </span>
            ))}
          </div>
        </Card>
      )}

      <Card className="mt-5">
        <CardTitle title="All nine numbers" />
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(MEANING).map(([n, m]) => (
            <li key={n} className={clsx('flex gap-3 rounded-xl p-3', [lifePath, birthday, nameNum].includes(Number(n)) ? 'bg-accent/[0.1]' : 'bg-surface2/40')}>
              <span className="font-display text-2xl text-accent">{n}</span>
              <span className="text-sm"><span className="font-semibold">{m.word}</span><span className="block text-xs text-muted">{m.text}</span></span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-xs text-faint">Numerology and astrology are interpretive traditions for reflection, not evidence-based predictions.</p>
      </Card>
    </>
  );
}
