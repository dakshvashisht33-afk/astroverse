import Link from 'next/link';
import clsx from 'clsx';

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={clsx('h-7 w-7', className)} aria-hidden>
      <circle cx="16" cy="16" r="13" fill="none" stroke="rgb(var(--accent))" strokeWidth="1.5" />
      <ellipse cx="16" cy="16" rx="13" ry="5" fill="none" stroke="rgb(var(--lavender))" strokeWidth="1.2" transform="rotate(-28 16 16)" opacity=".85" />
      <circle cx="16" cy="16" r="3.2" fill="rgb(var(--accent))" />
      <circle cx="26.4" cy="10.6" r="1.6" fill="rgb(var(--ink))" />
    </svg>
  );
}

export default function Logo({ href = '/', compact = false }: { href?: string; compact?: boolean }) {
  return (
    <Link href={href} className="group inline-flex items-center gap-2.5" aria-label="AstroVerse home">
      <LogoMark className="transition-transform duration-500 group-hover:rotate-12" />
      {!compact && <span className="font-display text-[1.35rem] font-medium tracking-tight">AstroVerse</span>}
    </Link>
  );
}
