'use client';

import { useEffect, useState } from 'react';

/**
 * The current date, available only after the page mounts in the browser.
 * Pages are prerendered, so formatting "now" on the server would freeze the
 * build date and use the server's locale.
 */
export function useClientNow() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => { setNow(new Date()); }, []);
  return now;
}

export const longDate = (d: Date | null) =>
  d ? d.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' }) : ' ';
