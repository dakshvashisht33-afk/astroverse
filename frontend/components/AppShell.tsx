'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { Check, ChevronDown, LogOut, Menu, Search, Sparkles, UserPlus, X } from 'lucide-react';
import Logo from './Logo';
import ThemeToggle from './ThemeToggle';
import CommandPalette, { useCommandPalette } from './CommandPalette';
import { NAV } from '@/lib/nav';
import { useAstro, useRequireLogin } from '@/lib/data';
import { LanguageSwitcher, useLanguage } from '@/lib/i18n';

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const path = usePathname();
  const { t } = useLanguage();
  return (
    <nav aria-label="Main" className="space-y-6">
      {NAV.map((g) => (
        <div key={g.title}>
          <p className="eyebrow mb-2 px-3">{t(g.title)}</p>
          <ul className="space-y-0.5">
            {g.items.map((item) => {
              const active = path === item.href || path.startsWith(item.href + '/');
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link href={item.href} onClick={onNavigate} aria-current={active ? 'page' : undefined}
                    className={clsx('group flex items-start gap-3 rounded-xl px-3 py-2.5 transition',
                      active ? 'bg-accent/[0.12]' : 'hover:bg-line/[0.05]')}>
                    <Icon className={clsx('mt-0.5 h-[18px] w-[18px] shrink-0', active ? 'text-accent' : 'text-muted group-hover:text-ink')} />
                    <span className="min-w-0">
                      <span className={clsx('block text-sm font-semibold', active ? 'text-ink' : 'text-ink/90')}>{t(item.label)}</span>
                      <span className="block text-xs leading-snug text-faint">{t(item.hint)}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function SearchButton({ onClick, className }: { onClick: () => void; className?: string }) {
  const { t } = useLanguage();
  return (
    <button onClick={onClick}
      className={clsx('flex w-full items-center gap-2.5 rounded-xl border border-line/[0.1] bg-surface2/70 px-3 py-2.5 text-sm text-faint transition hover:border-line/[0.2] hover:text-muted', className)}>
      <Search className="h-4 w-4" />
      <span className="flex-1 text-left">{t('Find a feature or term…')}</span>
      <kbd className="hidden rounded-md border border-line/[0.15] px-1.5 text-[11px] sm:inline">⌘K</kbd>
    </button>
  );
}

function ProfileSwitcher() {
  const { profiles, active, setActiveId, email, signOut } = useAstro();
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  if (!active) return null;
  const initial = active.label.trim()[0]?.toUpperCase() ?? '•';

  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-haspopup="menu"
        aria-label={`Viewing ${active.label}'s chart. Switch person`}
        className="flex items-center gap-2.5 rounded-xl border border-line/[0.1] py-1.5 pl-1.5 pr-3 transition hover:bg-line/[0.05]">
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-accent to-rose font-display text-sm font-semibold text-accent-ink">{initial}</span>
        <span className="hidden text-left sm:block">
          <span className="block text-sm font-semibold leading-tight">{active.label}</span>
          <span className="block text-[11px] leading-tight text-faint">{active.birth_city}</span>
        </span>
        <ChevronDown className="h-4 w-4 text-faint" />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 z-40 mt-2 w-64 animate-fade-up rounded-2xl border border-line/[0.12] bg-elev p-2 shadow-2xl">
          <p className="eyebrow px-2 pb-1 pt-1">{t('Viewing chart for')}</p>
          {profiles.map((p) => (
            <button key={p.id} role="menuitemradio" aria-checked={p.id === active.id}
              onClick={() => { setActiveId(p.id); setOpen(false); }}
              className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm hover:bg-line/[0.06]">
              <span className="flex-1">
                <span className="block font-medium">{p.label}</span>
                <span className="block text-xs text-faint">{p.dob} · {p.birth_city}</span>
              </span>
              {p.id === active.id && <Check className="h-4 w-4 text-accent" />}
            </button>
          ))}
          <div className="my-1 h-px bg-line/[0.08]" />
          <Link href="/onboarding" role="menuitem" onClick={() => setOpen(false)}
            className="flex items-center gap-2 rounded-lg px-2 py-2 text-sm font-semibold text-accent hover:bg-line/[0.06]">
            <UserPlus className="h-4 w-4" /> {t('Add a person')}
          </Link>
          <div className="my-1 h-px bg-line/[0.08]" />
          {email && <p className="truncate px-2 pt-1 text-xs text-faint">{email}</p>}
          <button role="menuitem" onClick={() => { setOpen(false); signOut(); }}
            className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm text-muted hover:bg-line/[0.06] hover:text-ink">
            <LogOut className="h-4 w-4" /> {t('Sign out')}
          </button>
        </div>
      )}
    </div>
  );
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const { open, setOpen } = useCommandPalette();
  const [drawer, setDrawer] = useState(false);
  const allowed = useRequireLogin();
  const path = usePathname();

  useEffect(() => { setDrawer(false); }, [path]);

  return (
    <div className="min-h-screen lg:pl-[272px]">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[272px] flex-col border-r border-line/[0.07] bg-elev/80 backdrop-blur lg:flex">
        <div className="px-5 pb-4 pt-6"><Logo href="/dashboard" /></div>
        <div className="px-3 pb-4"><SearchButton onClick={() => setOpen(true)} /></div>
        <div className="flex-1 overflow-y-auto px-3 pb-6"><NavLinks /></div>
        <div className="space-y-3 border-t border-line/[0.07] p-4">
          <Link href="/pricing" className="block rounded-xl bg-gradient-to-br from-accent/20 via-rose/10 to-lavender/15 p-3.5 transition hover:brightness-110">
            <span className="flex items-center gap-2 text-sm font-semibold"><Sparkles className="h-4 w-4 text-accent" /> Unlock deeper readings</span>
            <span className="mt-0.5 block text-xs text-muted">Unlimited Astro AI, all life-area charts, reports.</span>
          </Link>
          <LanguageSwitcher className="w-full" />
          <ThemeToggle withLabel className="w-full justify-start" />
        </div>
      </aside>

      {/* Mobile drawer */}
      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setDrawer(false)} />
          <div className="absolute inset-y-0 left-0 flex w-[86%] max-w-sm animate-fade-up flex-col bg-elev">
            <div className="flex items-center justify-between px-5 pb-3 pt-5">
              <Logo href="/dashboard" />
              <button onClick={() => setDrawer(false)} className="btn-ghost !px-2.5" aria-label="Close menu"><X className="h-5 w-5" /></button>
            </div>
            <div className="px-3 pb-3"><SearchButton onClick={() => { setDrawer(false); setOpen(true); }} /></div>
            <div className="flex-1 overflow-y-auto px-3 pb-4"><NavLinks onNavigate={() => setDrawer(false)} /></div>
            <div className="space-y-2 border-t border-line/[0.07] p-4">
              <LanguageSwitcher className="w-full" />
              <div className="flex gap-2">
                <Link href="/pricing" className="btn-primary flex-1">See plans</Link>
                <ThemeToggle />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Top bar */}
      <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-line/[0.06] bg-bg/80 px-4 py-3 backdrop-blur sm:px-6 lg:px-10">
        <button onClick={() => setDrawer(true)} className="btn-ghost !px-2.5 lg:hidden" aria-label="Open menu"><Menu className="h-5 w-5" /></button>
        <div className="lg:hidden"><Logo href="/dashboard" compact /></div>
        <div className="flex-1" />
        <button onClick={() => setOpen(true)} className="btn-ghost !px-2.5 lg:hidden" aria-label="Search"><Search className="h-5 w-5" /></button>
        <ProfileSwitcher />
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-20 pt-6 sm:px-6 lg:px-10 lg:pt-10">
        {allowed ? children : null}
      </main>

      <CommandPalette open={open} onClose={() => setOpen(false)} />
    </div>
  );
}
