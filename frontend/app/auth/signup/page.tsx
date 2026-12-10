'use client';

import Link from 'next/link';
import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import clsx from 'clsx';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import AuthFrame from '@/components/AuthFrame';
import { Notice } from '@/components/ui';
import api, { errorMessage, setToken } from '@/lib/api';
import { useAstro } from '@/lib/data';
import { useLanguage } from '@/lib/i18n';

const MIN = 8;

function SignupForm() {
  const { t } = useLanguage();
  const router = useRouter();
  const params = useSearchParams();
  const { signedIn } = useAstro();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const strongEnough = password.length >= MIN;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!strongEnough) { setError(`Please use at least ${MIN} characters.`); return; }
    setBusy(true); setError(null);
    try {
      await api.post('/auth/signup', { email: email.trim(), password });
      const body = new URLSearchParams({ username: email.trim(), password });
      const res = await api.post('/auth/login', body, { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } });
      setToken(res.data.access_token);
      signedIn();
      router.replace('/onboarding');
    } catch (err) {
      setError(errorMessage(err, 'Sign up failed. Please try again.'));
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium">{t('Email Address')}</span>
        <input type="email" className="field" autoComplete="email" required autoFocus value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium">{t('Password')}</span>
        <span className="relative block">
          <input type={show ? 'text' : 'password'} className="field pr-11" autoComplete="new-password" required minLength={MIN} value={password} onChange={(e) => setPassword(e.target.value)} />
          <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-faint hover:text-ink" aria-label={show ? 'Hide password' : 'Show password'}>
            {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </span>
        <span className={clsx('mt-1.5 block text-xs', password && !strongEnough ? 'text-coral' : 'text-faint')}>At least {MIN} characters.</span>
      </label>
      {error && <Notice tone="warn" title="Couldn’t create the account">{error}</Notice>}
      <button className="btn-primary w-full py-3" disabled={busy}>
        {busy ? <><Loader2 className="h-4 w-4 animate-spin" /> Creating account…</> : t('Create account')}
      </button>
      <p className="text-center text-xs text-faint">Next, you’ll add your birth details — it takes about a minute.</p>
      <p className="pt-2 text-center text-sm text-muted">
        {t('Already have an account?')} <Link href={`/auth/login${params.get('next') ? `?next=${encodeURIComponent(params.get('next')!)}` : ''}`} className="font-semibold text-accent">{t('Log in')}</Link>
      </p>
    </form>
  );
}

export default function SignupPage() {
  return (
    <AuthFrame title="Create your free account" subtitle="Save your chart, add family and friends, and come back to it any time.">
      <Suspense fallback={null}><SignupForm /></Suspense>
    </AuthFrame>
  );
}
