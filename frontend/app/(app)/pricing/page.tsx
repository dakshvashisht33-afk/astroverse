'use client';

import { useLanguage } from '@/lib/i18n';
import clsx from 'clsx';
import { Check, Minus } from 'lucide-react';
import { Card, Notice, PageHeader } from '@/components/ui';

const PLANS = [
  { id: 'free', name: 'Free', price: 0, tagline: 'Everything you need to get started.',
    perks: ['Birth chart, kundli & 16 life-area charts', 'Daily muhurat, panchang & horoscopes', 'Kundli matching & numerology', '5 Astro AI questions a month'] },
  { id: 'plus', name: 'Plus', price: 9.99, tagline: 'For people who check in every week.', popular: true,
    perks: ['Everything in Free', '100 Astro AI questions a month', 'Downloadable PDF reports', 'No ads, priority support'] },
  { id: 'pro', name: 'Pro', price: 29.99, tagline: 'For serious students and practitioners.',
    perks: ['Everything in Plus', 'Unlimited Astro AI', 'In-depth D1–D60 analysis', '1-on-1 consultations'] },
];

const COMPARE: [string, (string | boolean)[]][] = [
  ['Birth chart, kundli, yogas & dashas', [true, true, true]],
  ['Day timing, panchang and horoscopes', [true, true, true]],
  ['Kundli matching, numerology & 18 expert tools', [true, true, true]],
  ['Astro AI questions per month', ['5', '100', 'Unlimited']],
  ['Life-area charts (D1–D60)', ['Overview', 'Overview', 'In depth']],
  ['PDF reports', [false, true, true]],
  ['1-on-1 consultations', [false, false, true]],
];

const FAQ = [
  ['Can I cancel any time?', 'Yes. Your plan stays active until the end of the period you paid for.'],
  ['Do I need to know astrology?', 'No. Everything is explained in plain language, and Astro AI answers in everyday words.'],
  ['When can I upgrade?', 'Paid plans are coming soon. Everything on the Free plan works today.'],
];

export default function PricingPage() {
  const { t } = useLanguage();

  return (
    <>
      <PageHeader eyebrow={t('Plans')} title="Go deeper when you’re ready"
        description="Free covers the essentials for as long as you like. Upgrade for more Astro AI, reports and in-depth life-area readings." />

      <div className="mb-5"><Notice title="Paid plans are coming soon">Checkout isn’t open yet, so Plus and Pro can’t be bought. Everything in Free works today.</Notice></div>

      <div className="grid gap-5 md:grid-cols-3">
        {PLANS.map((p) => (
          <Card key={p.id} className={clsx('relative flex flex-col', p.popular && 'border-accent/50 shadow-glow')}>
            {p.popular && <span className="absolute -top-3 left-6 rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-ink">Most popular</span>}
            <h2 className="font-display text-2xl">{p.name}</h2>
            <p className="mt-1 text-sm text-muted">{p.tagline}</p>
            <p className="mt-5 flex items-baseline gap-1 whitespace-nowrap">
              <span className="font-display text-4xl xl:text-5xl">${p.price === 0 ? '0' : p.price}</span>
              <span className="text-sm text-faint">/ month</span>
            </p>
            <ul className="mt-6 flex-1 space-y-2.5">
              {p.perks.map((x) => <li key={x} className="flex items-start gap-2.5 text-sm"><Check className="mt-0.5 h-4 w-4 shrink-0 text-sage" />{x}</li>)}
            </ul>
            {p.id === 'free' ? (
              <button disabled className="btn-ghost mt-7 w-full">Your current plan</button>
            ) : (
              <button disabled className={clsx('mt-7 w-full cursor-not-allowed opacity-70', p.popular ? 'btn-primary' : 'btn-ghost')}>
                Coming soon
              </button>
            )}
          </Card>
        ))}
      </div>

      <Card className="mt-8 overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="border-b border-line/[0.08] text-left">
                <th className="px-6 py-4 font-display text-lg font-medium">Compare plans</th>
                {PLANS.map((p) => <th key={p.id} className="px-4 py-4 text-center font-semibold">{p.name}</th>)}
              </tr>
            </thead>
            <tbody>
              {COMPARE.map(([label, vals]) => (
                <tr key={label} className="border-b border-line/[0.05] last:border-0">
                  <td className="px-6 py-3 text-muted">{label}</td>
                  {vals.map((v, i) => (
                    <td key={i} className="px-4 py-3 text-center">
                      {v === true ? <Check className="mx-auto h-4 w-4 text-sage" /> : v === false ? <Minus className="mx-auto h-4 w-4 text-faint" /> : <span className="font-medium">{v}</span>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {FAQ.map(([q, a]) => (
          <div key={q} className="rounded-2xl border border-line/[0.08] p-5">
            <p className="font-semibold">{q}</p>
            <p className="mt-1.5 text-sm text-muted">{a}</p>
          </div>
        ))}
      </div>
    </>
  );
}
