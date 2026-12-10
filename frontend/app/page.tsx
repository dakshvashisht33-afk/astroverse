import Link from 'next/link';
import { ArrowRight, Check, Moon, Sun, Sunrise } from 'lucide-react';
import Logo from '@/components/Logo';
import Starfield from '@/components/Starfield';
import ThemeToggle from '@/components/ThemeToggle';
import ZodiacWheel from '@/components/ZodiacWheel';
import { SAMPLE_CHART } from '@/lib/sample';
import { HeaderAuth, HeroAuth } from '@/components/AuthButtons';
import { NAV } from '@/lib/nav';

const BIG_THREE = [
  { icon: Moon, title: 'Moon sign (rashi)', text: 'How you feel and what you need. Vedic forecasts are read from it.', tone: 'text-lavender' },
  { icon: Sunrise, title: 'Rising sign (lagna)', text: 'How others see you and how your houses are laid out. Needs your birth time.', tone: 'text-rose' },
  { icon: Sun, title: 'Sun sign', text: 'Your core self. In the Vedic zodiac it’s often one sign earlier than in magazines.', tone: 'text-accent' },
];

export default function Landing() {
  return (
    <div className="relative overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[900px] bg-[radial-gradient(60%_50%_at_70%_20%,rgb(var(--lavender)/0.16),transparent),radial-gradient(40%_40%_at_10%_10%,rgb(var(--accent)/0.12),transparent)]" />
      <Starfield className="h-[900px] opacity-60" />

      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <Logo />
        <nav className="flex items-center gap-2">
          <Link href="/learn" className="hidden px-3 py-2 text-sm font-medium text-muted hover:text-ink sm:block">Learn</Link>
          <Link href="/pricing" className="hidden px-3 py-2 text-sm font-medium text-muted hover:text-ink sm:block">Plans</Link>
          <ThemeToggle />
          <HeaderAuth />
        </nav>
      </header>

      {/* Hero */}
      <section className="relative z-10 mx-auto grid max-w-6xl items-center gap-12 px-5 pb-20 pt-10 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:pt-16">
        <div className="animate-fade-up">
          <p className="chip mb-6 border-accent/30 text-accent">Vedic astrology, explained in plain words</p>
          <h1 className="h-display text-[2.75rem] leading-[1.04] sm:text-6xl">
            Understand yourself through the sky you were born under.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
            AstroVerse turns your birth date, time and place into a clear kundli — then tells you what it means,
            which life chapter you’re in, which hours suit you today, and answers your questions. No jargon required.
          </p>
          <HeroAuth />
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
            {['Free account', 'Takes about a minute', 'English & हिन्दी'].map((t) => (
              <li key={t} className="flex items-center gap-1.5"><Check className="h-4 w-4 text-sage" />{t}</li>
            ))}
          </ul>
        </div>
        <div className="relative mx-auto w-full max-w-[520px]">
          <div aria-hidden className="absolute inset-[8%] rounded-full bg-accent/10 blur-3xl" />
          <div className="relative animate-spin-slow"><ZodiacWheel chart={SAMPLE_CHART} decorative /></div>
        </div>
      </section>

      {/* Big three */}
      <section className="relative z-10 border-y border-line/[0.07] bg-elev/60">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <p className="eyebrow">New to astrology?</p>
          <h2 className="h-display mt-2 max-w-2xl text-3xl sm:text-4xl">Start with three signs. We’ll explain the rest as you go.</h2>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {BIG_THREE.map(({ icon: Icon, title, text, tone }) => (
              <div key={title} className="card card-pad">
                <Icon className={`h-6 w-6 ${tone}`} />
                <h3 className="mt-4 font-display text-xl">{title}</h3>
                <p className="mt-2 text-muted">{text}</p>
              </div>
            ))}
          </div>
          <p className="mt-6 text-sm text-faint">
            Spot a word you don’t know? Every astrology term in the app has a dotted underline — tap it for a one-line explanation.
          </p>
        </div>
      </section>

      {/* Everything you can do */}
      <section className="relative z-10 mx-auto max-w-6xl px-5 py-20 sm:px-8">
        <p className="eyebrow">Everything in one place</p>
        <h2 className="h-display mt-2 text-3xl sm:text-4xl">What you can do with AstroVerse</h2>
        <div className="mt-10 space-y-10">
          {NAV.map((g) => (
            <div key={g.title}>
              <h3 className="mb-4 text-sm font-semibold text-muted">{g.title}</h3>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {g.items.map(({ href, label, hint, icon: Icon }) => (
                  <Link key={href} href={href} className="card card-pad group transition hover:-translate-y-0.5 hover:border-accent/30">
                    <span className="grid h-11 w-11 place-items-center rounded-xl bg-accent/10 text-accent"><Icon className="h-5 w-5" /></span>
                    <span className="mt-4 flex items-center gap-1.5 font-display text-lg">
                      {label}<ArrowRight className="h-4 w-4 opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100" />
                    </span>
                    <span className="mt-1 block text-sm text-muted">{hint}</span>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="relative z-10 mx-auto max-w-6xl px-5 pb-20 sm:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-accent/25 via-rose/15 to-lavender/20 px-6 py-14 text-center sm:px-12">
          <Starfield className="opacity-40" />
          <h2 className="h-display relative text-3xl sm:text-4xl">Your chart is waiting.</h2>
          <p className="relative mx-auto mt-3 max-w-lg text-muted">Enter your birth details once. Everything else in AstroVerse is built from them.</p>
          <div className="relative flex justify-center"><HeroAuth label="Get started" /></div>
        </div>
      </section>

      <footer className="relative z-10 border-t border-line/[0.07]">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-8 text-sm text-faint sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <Logo />
          <p>For reflection and entertainment. Not medical, legal or financial advice.</p>
        </div>
      </footer>
    </div>
  );
}
