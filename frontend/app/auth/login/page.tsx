'use client';

import Link from 'next/link';
import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import AuthFrame from '@/components/AuthFrame';
import { Notice } from '@/components/ui';
import api, { errorMessage, safeNext, setToken } from '@/lib/api';
import { useAstro } from '@/lib/data';
import { useLanguage } from '@/lib/i18n';

function LoginForm() {
  const { t } = useLanguage();
  const router = useRouter();
  const params = useSearchParams();
  const { signedIn } = useAstro();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setError(null);
    try {
      const body = new URLSearchParams({ username: email.trim(), password });
      const res = await api.post('/auth/login', body, { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } });
      setToken(res.data.access_token);
      signedIn();
      router.replace(safeNext(params.get('next')));
    } catch (err) {
      setError(errorMessage(err, 'Login failed. Please try again.'));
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
          <input type={show ? 'text' : 'password'} className="field pr-11" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-faint hover:text-ink" aria-label={show ? 'Hide password' : 'Show password'}>
            {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </span>
      </label>
      {error && <Notice tone="warn" title="Couldn’t log in">{error}</Notice>}
      <button className="btn-primary w-full py-3" disabled={busy}>
        {busy ? <><Loader2 className="h-4 w-4 animate-spin" /> Logging in…</> : t('Log in')}
      </button>
      <p className="pt-2 text-center text-sm text-muted">
        {t("Don't have an account?")} <Link href={`/auth/signup${params.get('next') ? `?next=${encodeURIComponent(params.get('next')!)}` : ''}`} className="font-semibold text-accent">{t('Create account')}</Link>
      </p>
    </form>
  );
}

export default function LoginPage() {
  return (
    <AuthFrame title="Welcome back" subtitle="Log in to see your chart, today’s timing and your forecasts.">
      <Suspense fallback={null}><LoginForm /></Suspense>
    </AuthFrame>
  );
}
