'use client';

import Link from 'next/link';
import { useId, useState } from 'react';
import { termById } from '@/lib/astro';

/**
 * An astrology word with a dotted underline. Hover, focus or tap it to get a
 * one-line plain-English definition, with a link to the full guide.
 */
export default function Term({ id, children }: { id: string; children?: React.ReactNode }) {
  const t = termById(id);
  const [open, setOpen] = useState(false);
  const tipId = useId();
  if (!t) return <>{children}</>;

  return (
    <span className="relative inline-block" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button type="button" aria-describedby={open ? tipId : undefined} onClick={() => setOpen((o) => !o)}
        onFocus={() => setOpen(true)} onBlur={() => setOpen(false)}
        className="cursor-help border-b border-dotted border-accent/70 text-inherit decoration-0 hover:text-accent">
        {children ?? t.term}
      </button>
      {open && (
        // pt-2 (not mt-2) so the pointer can travel into the tooltip without closing it
        <span className="absolute left-1/2 top-full z-50 w-72 -translate-x-1/2 pt-2">
          <span id={tipId} role="tooltip"
            className="block animate-fade-up rounded-xl border border-line/[0.12] bg-elev p-3.5 text-left text-[13px] font-normal normal-case leading-relaxed tracking-normal text-muted shadow-2xl">
            <span className="mb-1 block font-semibold text-ink">{t.term}</span>
            {t.short}
            <Link href={`/learn#${t.id}`} className="mt-2 block font-semibold text-accent" onMouseDown={(e) => e.preventDefault()}>
              Learn more →
            </Link>
          </span>
        </span>
      )}
    </span>
  );
}
