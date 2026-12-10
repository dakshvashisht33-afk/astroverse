'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import clsx from 'clsx';
import { BookOpen, CornerDownLeft, Search } from 'lucide-react';
import { ALL_NAV } from '@/lib/nav';
import { ASPECTS, GLOSSARY, HOUSES, ordinal, PLANETS, SIGNS, VARGAS } from '@/lib/astro';

interface Result {
  kind: 'Feature' | 'Sign' | 'Planet' | 'House' | 'Aspect' | 'Life area' | 'Term';
  title: string;
  hint: string;
  href: string;
  haystack: string;
  icon?: React.ComponentType<{ className?: string }>;
  glyph?: string;
}

const INDEX: Result[] = [
  ...ALL_NAV.map((n) => ({ kind: 'Feature' as const, title: n.label, hint: n.hint, href: n.href, icon: n.icon,
    haystack: [n.label, n.hint, ...(n.keywords ?? [])].join(' ') })),
  ...VARGAS.map((v) => ({ kind: 'Life area' as const, title: v.area, hint: `D${v.d} · ${v.sanskrit}`, href: `/life-areas?d=${v.d}`,
    haystack: `${v.area} d${v.d} ${v.sanskrit} ${v.plain}` })),
  ...SIGNS.map((s) => ({ kind: 'Sign' as const, title: s.name, hint: s.dates, href: `/learn#sign-${s.id}`, glyph: s.glyph,
    haystack: `${s.name} ${s.keywords.join(' ')} ${s.plain}` })),
  ...PLANETS.map((p) => ({ kind: 'Planet' as const, title: p.name, hint: p.represents, href: `/learn#planet-${p.id}`, glyph: p.glyph,
    haystack: `${p.name} ${p.represents} ${p.plain}` })),
  ...HOUSES.map((h) => ({ kind: 'House' as const, title: `${ordinal(h.n)} house`, hint: h.area, href: `/learn#house-${h.n}`,
    haystack: `${h.n} house ${h.area} ${h.plain}` })),
  ...ASPECTS.map((a) => ({ kind: 'Aspect' as const, title: a.name, hint: `${a.angle}° · ${a.tone}`, href: `/learn#aspect-${a.id}`, glyph: a.symbol,
    haystack: `${a.name} aspect ${a.tone} ${a.plain}` })),
  ...GLOSSARY.map((g) => ({ kind: 'Term' as const, title: g.term, hint: g.short, href: `/learn#${g.id}`,
    haystack: `${g.term} ${(g.aka ?? []).join(' ')} ${g.short}` })),
];

export function useCommandPalette() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setOpen((o) => !o); }
      if (e.key === '/' && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) {
        e.preventDefault(); setOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  return { open, setOpen };
}

export default function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState('');
  const [i, setI] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => { if (open) { setQ(''); setI(0); setTimeout(() => inputRef.current?.focus(), 0); } }, [open]);

  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return INDEX.filter((r) => r.kind === 'Feature');
    const words = s.split(/\s+/);
    return INDEX
      .filter((r) => words.every((w) => r.haystack.toLowerCase().includes(w)))
      .sort((a, b) => Number(!a.title.toLowerCase().startsWith(s)) - Number(!b.title.toLowerCase().startsWith(s)))
      .slice(0, 30);
  }, [q]);

  useEffect(() => { setI(0); }, [q]);
  useEffect(() => { listRef.current?.querySelector(`[data-i="${i}"]`)?.scrollIntoView({ block: 'nearest' }); }, [i]);

  if (!open) return null;

  const go = (r?: Result) => { if (!r) return; onClose(); router.push(r.href); };

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center bg-black/50 px-4 pt-[12vh] backdrop-blur-sm" onMouseDown={onClose}>
      <div role="dialog" aria-modal="true" aria-label="Search AstroVerse" onMouseDown={(e) => e.stopPropagation()}
        className="w-full max-w-xl animate-fade-up overflow-hidden rounded-2xl border border-line/[0.12] bg-elev shadow-2xl">
        <div className="flex items-center gap-3 border-b border-line/[0.08] px-4">
          <Search className="h-5 w-5 text-faint" />
          <input ref={inputRef} value={q} onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') { e.preventDefault(); setI((x) => Math.min(x + 1, results.length - 1)); }
              if (e.key === 'ArrowUp') { e.preventDefault(); setI((x) => Math.max(x - 1, 0)); }
              if (e.key === 'Enter') go(results[i]);
              if (e.key === 'Escape') onClose();
            }}
            placeholder="Search features, signs, planets or any astrology word…"
            className="h-14 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-faint focus-visible:outline-none" />
          <kbd className="rounded-md border border-line/[0.15] px-1.5 py-0.5 text-[11px] text-faint">Esc</kbd>
        </div>
        <ul ref={listRef} className="max-h-[55vh] overflow-y-auto p-2" role="listbox">
          {!q && <li className="eyebrow px-3 pb-1 pt-2">Go to</li>}
          {results.map((r, idx) => {
            const Icon = r.icon ?? BookOpen;
            return (
              <li key={r.kind + r.title} data-i={idx} role="option" aria-selected={idx === i}>
                <button onMouseEnter={() => setI(idx)} onClick={() => go(r)}
                  className={clsx('flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left', idx === i && 'bg-line/[0.07]')}>
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-surface2 text-accent">
                    {r.glyph ? <span className="glyph text-lg">{r.glyph}</span> : <Icon className="h-4 w-4" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-ink">{r.title}</span>
                    <span className="block truncate text-xs text-muted">{r.hint}</span>
                  </span>
                  <span className="text-[11px] text-faint">{r.kind}</span>
                  {idx === i && <CornerDownLeft className="h-3.5 w-3.5 text-faint" />}
                </button>
              </li>
            );
          })}
          {results.length === 0 && (
            <li className="px-3 py-10 text-center text-sm text-muted">
              Nothing matches “{q}”. Try a word like <em>career</em>, <em>moon</em> or <em>marriage</em>.
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}
