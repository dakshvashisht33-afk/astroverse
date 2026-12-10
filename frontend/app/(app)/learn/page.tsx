'use client';

import { useMemo, useState } from 'react';
import clsx from 'clsx';
import { Search } from 'lucide-react';
import { Card, ELEMENT_BG, ELEMENT_TEXT, PageHeader } from '@/components/ui';
import { ASPECTS, ELEMENT_LABEL, GLOSSARY, HOUSES, ordinal, PLANETS, SIGNS, TIMING, VARGAS, type Element } from '@/lib/astro';

const SECTIONS = [
  { id: 'start', label: 'Start here' },
  { id: 'signs', label: 'The 12 signs' },
  { id: 'planets', label: 'The planets' },
  { id: 'houses', label: 'The 12 houses' },
  { id: 'aspects', label: 'Aspects' },
  { id: 'life-areas', label: 'Life-area charts' },
  { id: 'timing', label: 'Day timing' },
  { id: 'glossary', label: 'Glossary A–Z' },
];

// Anchored entries get highlighted when someone lands on them from search or a tooltip.
const anchor = 'scroll-mt-24 rounded-2xl transition target:ring-2 target:ring-accent target:ring-offset-4 target:ring-offset-bg';

function Section({ id, title, intro, children }: { id: string; title: string; intro?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24">
      <h2 className="h-display text-2xl sm:text-3xl">{title}</h2>
      {intro && <p className="mt-2 max-w-2xl text-muted">{intro}</p>}
      <div className="mt-6">{children}</div>
    </section>
  );
}

export default function LearnPage() {
  const [q, setQ] = useState('');
  const glossary = useMemo(() => {
    const s = q.trim().toLowerCase();
    return [...GLOSSARY]
      .sort((a, b) => a.term.localeCompare(b.term))
      .filter((g) => !s || [g.term, g.short, ...(g.aka ?? [])].join(' ').toLowerCase().includes(s));
  }, [q]);

  return (
    <>
      <PageHeader eyebrow="Learn astrology" title="Astrology, explained simply"
        description="Everything you’ll see in AstroVerse, in plain words. Read it top to bottom in about ten minutes, or jump to what you need." />

      <div className="grid gap-10 lg:grid-cols-[200px_minmax(0,1fr)]">
        <nav aria-label="On this page" className="hidden lg:block">
          <ul className="sticky top-24 space-y-1 border-l border-line/[0.1] text-sm">
            {SECTIONS.map((s) => (
              <li key={s.id}><a href={`#${s.id}`} className="-ml-px block border-l border-transparent py-1 pl-4 text-muted hover:border-accent hover:text-ink">{s.label}</a></li>
            ))}
          </ul>
        </nav>

        <div className="min-w-0 space-y-16">
          <Section id="start" title="Start here" intro="A birth chart is a snapshot of the sky at the moment you were born. Every part of it answers one of three questions.">
            <div className="grid gap-3 md:grid-cols-3">
              {[
                { k: 'Planet', q: 'What?', t: 'Which part of you — feelings, love, drive, thinking…', c: 'from-accent/25' },
                { k: 'Sign', q: 'How?', t: 'The style it acts in — bold, careful, dreamy, social…', c: 'from-lavender/25' },
                { k: 'House', q: 'Where?', t: 'The area of life it shows up in — home, work, love…', c: 'from-rose/25' },
              ].map((x) => (
                <div key={x.k} className={clsx('rounded-2xl border border-line/[0.08] bg-gradient-to-br to-transparent p-5', x.c)}>
                  <p className="font-display text-3xl">{x.q}</p>
                  <p className="mt-1 font-semibold">{x.k}</p>
                  <p className="mt-2 text-sm text-muted">{x.t}</p>
                </div>
              ))}
            </div>
            <Card className="mt-4">
              <p className="eyebrow mb-2">Putting it together</p>
              <p className="text-lg leading-relaxed">
                “<span className="text-accent">Venus</span> in <span className="text-lavender">Cancer</span> in the <span className="text-rose">10th house</span>”
                means: your <span className="text-accent">love and values</span> are <span className="text-lavender">caring and protective</span>, and show up in
                your <span className="text-rose">career and public image</span>.
              </p>
              <p className="mt-3 text-sm text-muted">
                Most people start with their <strong>big three</strong>: Sun sign (core self), Moon sign (feelings) and Rising sign (first impression).
              </p>
            </Card>
          </Section>

          <Section id="signs" title="The 12 signs" intro="Each sign has an element (its energy), a modality (how it handles change) and a ruling planet.">
            <div className="mb-5 flex flex-wrap gap-2">
              {(Object.keys(ELEMENT_LABEL) as Element[]).map((e) => (
                <span key={e} className={clsx('chip border-transparent', ELEMENT_BG[e])}>
                  <span className={clsx('h-2 w-2 rounded-full', `bg-${e}`)} /> <span className="text-ink">{ELEMENT_LABEL[e].name}</span> — {ELEMENT_LABEL[e].plain}
                </span>
              ))}
            </div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {SIGNS.map((s) => (
                <article key={s.id} id={`sign-${s.id}`} className={clsx('card card-pad relative overflow-hidden', anchor)}>
                  <span aria-hidden className={clsx('glyph absolute -right-2 -top-4 text-[96px] leading-none opacity-[0.1]', ELEMENT_TEXT[s.element])}>{s.glyph}</span>
                  <div className="flex items-center gap-3">
                    <span className={clsx('glyph grid h-11 w-11 place-items-center rounded-xl text-2xl', ELEMENT_BG[s.element], ELEMENT_TEXT[s.element])}>{s.glyph}</span>
                    <div><h3 className="font-display text-xl leading-tight">{s.name}</h3><p className="text-xs text-faint">{s.dates}</p></div>
                  </div>
                  <p className="mt-3 text-sm text-muted">{s.plain}</p>
                  <p className="mt-3 text-xs text-faint">{ELEMENT_LABEL[s.element].name} · {s.modality} · Ruled by {s.ruler}</p>
                </article>
              ))}
            </div>
          </Section>

          <Section id="planets" title="The planets" intro="Astrologers call the Sun and Moon “planets” too. The faster a planet moves, the more personal it is.">
            <div className="grid gap-3 sm:grid-cols-2">
              {PLANETS.map((p) => (
                <article key={p.id} id={`planet-${p.id}`} className={clsx('card card-pad flex gap-4', anchor)}>
                  <span className="glyph grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-accent/10 text-2xl text-accent">{p.glyph}</span>
                  <div>
                    <h3 className="font-display text-xl leading-tight">{p.name}</h3>
                    <p className="text-sm font-semibold text-accent">{p.represents}</p>
                    <p className="mt-1.5 text-sm text-muted">{p.plain}</p>
                    <p className="mt-1.5 text-xs text-faint">Full trip around the zodiac: {p.cycle}</p>
                  </div>
                </article>
              ))}
            </div>
          </Section>

          <Section id="houses" title="The 12 houses" intro="The chart is split into 12 houses, each covering part of everyday life. A planet in a house brings its energy to that area.">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {HOUSES.map((h) => (
                <article key={h.n} id={`house-${h.n}`} className={clsx('card card-pad', anchor)}>
                  <p className="font-display text-3xl text-accent">{h.n}</p>
                  <h3 className="mt-1 font-semibold">{ordinal(h.n)} house · {h.area}</h3>
                  <p className="mt-1 text-sm text-muted">{h.plain}</p>
                </article>
              ))}
            </div>
          </Section>

          <Section id="aspects" title="Aspects" intro="Aspects are angles between planets. They show which parts of you cooperate, and which pull against each other.">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {ASPECTS.map((a) => (
                <article key={a.id} id={`aspect-${a.id}`} className={clsx('card card-pad', anchor)}>
                  <div className="flex items-center justify-between">
                    <span className={clsx('glyph text-3xl', a.tone === 'harmonious' ? 'text-sage' : a.tone === 'challenging' ? 'text-coral' : 'text-accent')}>{a.symbol}</span>
                    <span className="chip">{a.angle}°</span>
                  </div>
                  <h3 className="mt-3 font-display text-xl">{a.name}</h3>
                  <p className={clsx('text-xs font-semibold capitalize', a.tone === 'harmonious' ? 'text-sage' : a.tone === 'challenging' ? 'text-coral' : 'text-accent')}>{a.tone}</p>
                  <p className="mt-2 text-sm text-muted">{a.plain}</p>
                </article>
              ))}
            </div>
          </Section>

          <Section id="life-areas" title="Life-area charts" intro="A Vedic technique: each sign is divided into smaller slices to create a separate chart for one part of life. “D9” means each sign is split into 9.">
            <div className="card overflow-hidden p-0">
              {VARGAS.map((v, i) => (
                <div key={v.d} className={clsx('flex gap-4 p-4 sm:px-6', i && 'border-t border-line/[0.06]')}>
                  <span className="w-12 shrink-0 font-display text-xl text-accent">D{v.d}</span>
                  <div><p className="font-semibold">{v.area} <span className="text-sm font-normal text-faint">· {v.sanskrit}</span></p><p className="text-sm text-muted">{v.plain}</p></div>
                </div>
              ))}
            </div>
          </Section>

          <Section id="timing" title="Day timing" intro="Vedic tradition marks some hours of each day as better than others for beginnings.">
            <div className="grid gap-3 sm:grid-cols-2">
              {TIMING.map((t) => (
                <article key={t.id} id={`timing-${t.id}`} className={clsx('card card-pad', anchor)}>
                  <p className={clsx('text-xs font-bold uppercase tracking-wider', t.type === 'auspicious' ? 'text-sage' : 'text-coral')}>
                    {t.type === 'auspicious' ? 'Favourable' : 'Avoid for new starts'}
                  </p>
                  <h3 className="mt-1 font-display text-xl">{t.name}</h3>
                  <p className="mt-1 text-sm text-muted">{t.plain}</p>
                </article>
              ))}
            </div>
          </Section>

          <Section id="glossary" title="Glossary A–Z">
            <div className="relative mb-5 max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" />
              <input className="field pl-10" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter terms, e.g. “lagna” or “kundli”" aria-label="Filter glossary" />
            </div>
            <dl className="card divide-y divide-line/[0.06] p-0">
              {glossary.map((g) => (
                <div key={g.id} id={g.id} className={clsx('px-5 py-4 sm:px-6', anchor)}>
                  <dt className="font-semibold">{g.term}{g.aka && <span className="ml-2 text-xs font-normal text-faint">also: {g.aka.join(', ')}</span>}</dt>
                  <dd className="mt-1 text-sm text-muted">{g.short} {g.long}</dd>
                </div>
              ))}
              {glossary.length === 0 && <p className="px-6 py-8 text-sm text-muted">No terms match “{q}”.</p>}
            </dl>
          </Section>
        </div>
      </div>
    </>
  );
}
