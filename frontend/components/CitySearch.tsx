'use client';

import { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { Check, Loader2, MapPin, Search } from 'lucide-react';
import tzLookup from '@photostructure/tz-lookup';
import { cityLabel, searchCities } from '@/lib/cities';

export interface Place { name: string; lat: number; lon: number; tz: string }

type Feature = {
  geometry?: { coordinates?: [number, number] };
  properties?: { name?: string; city?: string; state?: string; country?: string; district?: string; county?: string; osm_id?: number };
};

const uniq = (xs: (string | undefined)[]) => xs.filter(Boolean).filter((v, i, a) => a.indexOf(v) === i) as string[];

function fromFeature(f: Feature): (Place & { title: string; detail: string }) | null {
  const p = f.properties ?? {};
  const c = f.geometry?.coordinates;
  if (!c || c.length < 2) return null;
  const [lon, lat] = c;
  let tz: string;
  try { tz = tzLookup(lat, lon); } catch { return null; }
  const title = p.name || p.city || p.district || p.county || 'Unknown place';
  const detail = uniq([p.city && p.city !== title ? p.city : undefined, p.state, p.country]).join(', ');
  return { name: uniq([title, p.state, p.country]).join(', '), lat, lon, tz, title, detail };
}

/**
 * Type-ahead birthplace search. Uses the free Photon geocoder (OpenStreetMap) and works
 * out the time zone from the coordinates; falls back to a built-in list of major cities.
 */
export default function CitySearch({ value, onChange, autoFocus, label = 'Search for the birth city' }: {
  value: Place | null; onChange: (p: Place | null) => void; autoFocus?: boolean; label?: string;
}) {
  const [q, setQ] = useState(value?.name ?? '');
  const [results, setResults] = useState<(Place & { title: string; detail: string })[]>([]);
  const [loading, setLoading] = useState(false);
  const [fallback, setFallback] = useState(false);
  const picked = useRef(!!value);

  useEffect(() => {
    const query = q.trim();
    if (picked.current || query.length < 2) { setResults([]); setLoading(false); return; }
    const ctrl = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=7&lang=en`, { signal: ctrl.signal });
        if (!res.ok) throw new Error('search unavailable');
        const data = await res.json();
        const list = (Array.isArray(data.features) ? data.features : []).map(fromFeature).filter(Boolean) as (Place & { title: string; detail: string })[];
        setResults(list);
        setFallback(false);
      } catch {
        if (ctrl.signal.aborted) return;
        setFallback(true);
        setResults(searchCities(query, 6).map((c) => ({ name: cityLabel(c), lat: c.lat, lon: c.lon, tz: c.tz, title: c.name, detail: c.country })));
      } finally {
        if (!ctrl.signal.aborted) setLoading(false);
      }
    }, 300);
    return () => { window.clearTimeout(timer); ctrl.abort(); };
  }, [q]);

  return (
    <div className="space-y-3">
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium">{label}</span>
        <span className="relative block">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" />
          <input className="field pl-10" autoFocus={autoFocus} value={q} autoComplete="off" placeholder="Start typing, e.g. Varanasi or London"
            onChange={(e) => { picked.current = false; setQ(e.target.value); onChange(null); }} />
          {loading && <Loader2 className="absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-faint" />}
        </span>
      </label>
      {value ? (
        <div className="flex items-center gap-3 rounded-xl border border-accent bg-accent/[0.08] p-3">
          <Check className="h-4 w-4 shrink-0 text-accent" />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold">{value.name}</span>
            <span className="block text-xs text-faint">{value.lat.toFixed(3)}, {value.lon.toFixed(3)} · {value.tz.replace(/_/g, ' ')}</span>
          </span>
        </div>
      ) : (
        <>
          <ul className="grid gap-2 sm:grid-cols-2" role="listbox" aria-label="Matching places">
            {results.map((r) => (
              <li key={`${r.lat},${r.lon},${r.title}`}>
                <button type="button" role="option" aria-selected={false}
                  onClick={() => { picked.current = true; setQ(r.name); setResults([]); onChange({ name: r.name, lat: r.lat, lon: r.lon, tz: r.tz }); }}
                  className={clsx('flex w-full items-center gap-3 rounded-xl border border-line/[0.1] p-3 text-left transition hover:border-accent/40 hover:bg-line/[0.03]')}>
                  <MapPin className="h-4 w-4 shrink-0 text-faint" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{r.title}</span>
                    <span className="block truncate text-xs text-faint">{r.detail || r.tz}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {!loading && q.trim().length >= 2 && results.length === 0 && <p className="text-sm text-muted">No matching places found. Try a nearby larger town.</p>}
          {fallback && results.length > 0 && <p className="text-xs text-faint">Place search is offline, so these come from our built-in list of major cities.</p>}
        </>
      )}
    </div>
  );
}
