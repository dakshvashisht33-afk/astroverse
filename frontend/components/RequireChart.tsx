'use client';

import Link from 'next/link';
import { AlertTriangle, Sparkles } from 'lucide-react';
import { useAstro } from '@/lib/data';
import type { BirthProfile, ChartData } from '@/lib/types';
import { EmptyState, Skeleton } from './ui';

/** Renders its children only once a birth chart is available, with friendly loading / empty / error states. */
export default function RequireChart({
  children,
}: { children: (chart: ChartData, profile: BirthProfile) => React.ReactNode }) {
  const { status, chart, active, error, reload } = useAstro();

  if (status === 'needs-onboarding') {
    return (
      <EmptyState icon={Sparkles} title="Let’s make your birth chart"
        action={<Link href="/onboarding" className="btn-primary">Add my birth details</Link>}>
        It takes about a minute. You’ll need your date of birth, and ideally the time and city.
      </EmptyState>
    );
  }

  if (status === 'error') {
    return (
      <EmptyState icon={AlertTriangle} title="We couldn’t load your chart"
        action={<button onClick={reload} className="btn-primary">Try again</button>}>
        {error}
      </EmptyState>
    );
  }

  if (!chart || !active) {
    return (
      <div className="grid gap-5 lg:grid-cols-3" aria-busy="true" aria-label="Loading your chart">
        <Skeleton className="h-40 lg:col-span-2" />
        <Skeleton className="h-40" />
        <Skeleton className="h-72 lg:col-span-3" />
      </div>
    );
  }

  return <>{children(chart, active)}</>;
}
