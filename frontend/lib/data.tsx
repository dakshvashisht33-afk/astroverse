'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import api, { clearToken, errorMessage, getToken, isUnauthorized, wakeServer } from './api';
import { HOUSES, signFromLongitude } from './astro';
import type { BirthProfile, ChartData } from './types';

type Status = 'signed-out' | 'loading' | 'ready' | 'needs-onboarding' | 'error';

interface AstroState {
  status: Status;
  error: string | null;
  email: string | null;
  profiles: BirthProfile[];
  active: BirthProfile | null;
  chart: ChartData | null;
  setActiveId: (id: string) => void;
  reload: () => void;
  /** Call after a successful login so the app picks up the new token. */
  signedIn: () => void;
  signOut: () => void;
}

const Ctx = createContext<AstroState | null>(null);
const ACTIVE_KEY = 'astroverse.activeProfile';

const safeGet = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const safeSet = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* storage unavailable */ } };

// Responses that are expensive to calculate are kept for the session, keyed by URL,
// so moving between pages doesn't recalculate the same chart.
const cache = new Map<string, unknown>();
const inflight = new Map<string, Promise<unknown>>();

export function fetchCached<T>(path: string): Promise<T> {
  if (cache.has(path)) return Promise.resolve(cache.get(path) as T);
  if (!inflight.has(path)) {
    inflight.set(path, api.get<T>(path)
      .then(({ data }) => { cache.set(path, data); return data; })
      .finally(() => inflight.delete(path)));
  }
  return inflight.get(path) as Promise<T>;
}

export function AstroProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<Status>('loading');
  const [error, setError] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [profiles, setProfiles] = useState<BirthProfile[]>([]);
  const [activeId, setActiveIdState] = useState<string | null>(null);
  const [chart, setChart] = useState<ChartData | null>(null);
  const [nonce, setNonce] = useState(0);

  const reload = useCallback(() => { cache.clear(); setNonce((n) => n + 1); }, []);
  const setActiveId = useCallback((id: string) => { setActiveIdState(id); safeSet(ACTIVE_KEY, id); }, []);

  const signOut = useCallback(() => {
    clearToken();
    cache.clear();
    setProfiles([]); setActiveIdState(null); setChart(null); setEmail(null);
    setStatus('signed-out');
  }, []);

  const handleError = useCallback((err: unknown) => {
    if (isUnauthorized(err)) { signOut(); return; }
    setError(errorMessage(err));
    setStatus('error');
  }, [signOut]);

  // 1. Who is signed in, and which people (birth profiles) do they have?
  useEffect(() => {
    wakeServer();
    if (!getToken()) { setStatus('signed-out'); return; }
    let cancelled = false;
    setStatus('loading');
    setError(null);
    api.get<{ email: string }>('/auth/me').then(({ data }) => { if (!cancelled) setEmail(data.email); }).catch(() => {});
    api.get<BirthProfile[]>('/profile/birth-profiles')
      .then(({ data }) => {
        if (cancelled) return;
        setProfiles(data);
        if (!data.length) { setStatus('needs-onboarding'); return; }
        const saved = safeGet(ACTIVE_KEY);
        setActiveIdState(data.find((p) => p.id === saved)?.id ?? data[0].id);
      })
      .catch((err) => { if (!cancelled) handleError(err); });
    return () => { cancelled = true; };
  }, [nonce, handleError]);

  // 2. The birth chart of the selected person.
  useEffect(() => {
    if (!activeId) return;
    let cancelled = false;
    setChart(null);
    fetchCached<ChartData>(`/chart/natal/${activeId}`)
      .then((data) => { if (!cancelled) { setChart(data); setStatus('ready'); } })
      .catch((err) => { if (!cancelled) handleError(err); });
    return () => { cancelled = true; };
  }, [activeId, nonce, handleError]);

  const value = useMemo<AstroState>(() => ({
    status,
    error,
    email,
    profiles,
    active: profiles.find((p) => p.id === activeId) ?? null,
    chart,
    setActiveId,
    reload,
    signedIn: reload,
    signOut,
  }), [status, error, email, profiles, activeId, chart, setActiveId, reload, signOut]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAstro() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useAstro must be used inside AstroProvider');
  return ctx;
}

/** Sends signed-out visitors to the login page, then back here afterwards. */
/** Pages anyone can read without an account. */
export const PUBLIC_PATHS = ['/learn', '/pricing'];

export function useRequireLogin() {
  const { status } = useAstro();
  const router = useRouter();
  const path = usePathname();
  const isPublic = PUBLIC_PATHS.includes(path);
  useEffect(() => {
    if (status === 'signed-out' && !isPublic) router.replace(`/auth/login?next=${encodeURIComponent(path)}`);
  }, [status, router, path, isPublic]);
  return isPublic || status !== 'signed-out';
}

/** Sun, Moon and Rising signs: the quickest summary of a chart. */
export function bigThree(chart: ChartData | null) {
  if (!chart) return null;
  return {
    sun: chart.planets.Sun?.sign,
    moon: chart.planets.Moon?.sign,
    rising: chart.houses ? signFromLongitude(chart.houses.ascendant).name : undefined,
  };
}

/** Fetch one endpoint (cached for the session). Pass null to wait. */
export function useResource<T>(path: string | null) {
  const { signOut } = useAstro();
  const [data, setData] = useState<T | null>(() => (path && cache.has(path) ? (cache.get(path) as T) : null));
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!path) return;
    let cancelled = false;
    if (cache.has(path)) { setData(cache.get(path) as T); setError(null); return; }
    setLoading(true);
    setError(null);
    setData(null);
    fetchCached<T>(path)
      .then((d) => { if (!cancelled) setData(d); })
      .catch((err) => {
        if (cancelled) return;
        if (isUnauthorized(err)) signOut();
        else setError(errorMessage(err));
      })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [path, signOut]);

  return { data, error, loading };
}

export const houseArea = (n: number) => HOUSES.find((h) => h.n === n)?.area ?? '';
