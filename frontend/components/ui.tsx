'use client';

import Link from 'next/link';
import clsx from 'clsx';
import { AlertTriangle, ArrowRight, FlaskConical, Info } from 'lucide-react';
import type { Element } from '@/lib/astro';
import { signByName } from '@/lib/astro';

export function PageHeader({
  eyebrow, title, description, actions,
}: { eyebrow?: string; title: React.ReactNode; description?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <header className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
        <h1 className="h-display text-3xl sm:text-[2.5rem] sm:leading-[1.1]">{title}</h1>
        {description && <p className="mt-3 text-[15px] leading-relaxed text-muted">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

export function Card({
  className, children, as: As = 'section', ...rest
}: React.HTMLAttributes<HTMLElement> & { as?: 'section' | 'div' | 'article' }) {
  return <As className={clsx('card card-pad', className)} {...rest}>{children}</As>;
}

export function CardTitle({ title, hint, action }: { title: React.ReactNode; hint?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="mb-4 flex items-start justify-between gap-3">
      <div>
        <h2 className="font-display text-xl font-medium">{title}</h2>
        {hint && <p className="mt-1 text-sm text-muted">{hint}</p>}
      </div>
      {action}
    </div>
  );
}

export function LinkArrow({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="group inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-sm font-semibold text-accent">
      {children}
      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}

export const ELEMENT_TEXT: Record<Element, string> = {
  fire: 'text-fire', earth: 'text-earth', air: 'text-air', water: 'text-water',
};
export const ELEMENT_BG: Record<Element, string> = {
  fire: 'bg-fire/15', earth: 'bg-earth/15', air: 'bg-air/15', water: 'bg-water/15',
};

export function SignBadge({ sign, size = 'md' }: { sign?: string; size?: 'sm' | 'md' }) {
  const s = signByName(sign);
  if (!s) return <span className="text-faint">—</span>;
  return (
    <span className={clsx('inline-flex items-center gap-1.5 rounded-full font-medium', ELEMENT_BG[s.element],
      size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-sm')}>
      <span className={clsx('glyph', ELEMENT_TEXT[s.element])}>{s.glyph}</span>
      <span className="text-ink">{s.name}</span>
    </span>
  );
}

export function Segmented<T extends string>({
  value, onChange, options, label,
}: { value: T; onChange: (v: T) => void; options: { value: T; label: string }[]; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-xl border border-line/[0.1] bg-surface2 p-1">
      {options.map((o) => (
        <button key={o.value} role="radio" aria-checked={value === o.value} onClick={() => onChange(o.value)}
          className={clsx('rounded-lg px-3 py-1.5 text-sm font-medium transition',
            value === o.value ? 'bg-surface text-ink shadow-card' : 'text-muted hover:text-ink')}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={clsx('animate-pulse rounded-xl bg-line/[0.07]', className)} />;
}

export function Notice({ tone = 'info', title, children, action }: {
  tone?: 'info' | 'warn' | 'demo'; title: string; children?: React.ReactNode; action?: React.ReactNode;
}) {
  const Icon = tone === 'warn' ? AlertTriangle : tone === 'demo' ? FlaskConical : Info;
  return (
    <div className={clsx('flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center',
      tone === 'warn' && 'border-coral/30 bg-coral/[0.07]',
      tone === 'demo' && 'border-lavender/30 bg-lavender/[0.07]',
      tone === 'info' && 'border-sky/30 bg-sky/[0.07]')}>
      <Icon className={clsx('h-5 w-5 shrink-0', tone === 'warn' ? 'text-coral' : tone === 'demo' ? 'text-lavender' : 'text-sky')} />
      <div className="flex-1 text-sm">
        <p className="font-semibold text-ink">{title}</p>
        {children && <div className="mt-0.5 text-muted">{children}</div>}
      </div>
      {action}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, children, action }: {
  icon: React.ComponentType<{ className?: string }>; title: string; children?: React.ReactNode; action?: React.ReactNode;
}) {
  return (
    <div className="card flex flex-col items-center px-6 py-14 text-center">
      <div className="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-accent/10">
        <Icon className="h-6 w-6 text-accent" />
      </div>
      <h2 className="font-display text-2xl">{title}</h2>
      {children && <p className="mt-2 max-w-md text-muted">{children}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
