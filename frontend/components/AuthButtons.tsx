'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useAstro } from '@/lib/data';

/** Header and hero buttons that change once someone is signed in. */
export function HeaderAuth() {
  const { status } = useAstro();
  if (status !== 'signed-out') return <Link href="/dashboard" className="btn-ghost">Open app</Link>;
  return (
    <>
      <Link href="/auth/login" className="px-3 py-2 text-sm font-semibold text-muted hover:text-ink">Log in</Link>
      <Link href="/auth/signup" className="btn-primary">Sign up free</Link>
    </>
  );
}

export function HeroAuth({ label = 'Create my free chart' }: { label?: string }) {
  const { status } = useAstro();
  const signedIn = status !== 'signed-out';
  return (
    <div className="mt-8 flex flex-wrap gap-3">
      <Link href={signedIn ? '/dashboard' : '/auth/signup'} className="btn-primary px-6 py-3 text-base">
        {signedIn ? 'Go to my dashboard' : label} <ArrowRight className="h-4 w-4" />
      </Link>
      {!signedIn && <Link href="/auth/login" className="btn-ghost px-6 py-3 text-base">I have an account</Link>}
    </div>
  );
}
