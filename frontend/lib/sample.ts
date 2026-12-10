// A fixed, made-up chart used only to draw the decorative wheel on the landing page.
import { signFromLongitude } from './astro';
import type { ChartData } from './types';

const lon: Record<string, number> = {
  Sun: 113.4, Moon: 231.8, Mercury: 129.1, Venus: 95.9, Mars: 178.3, Jupiter: 10.6, Saturn: 295.2, Rahu: 263.5, Ketu: 83.5,
};

export const SAMPLE_CHART: ChartData = {
  profile_label: 'Sample',
  planets: Object.fromEntries(Object.entries(lon).map(([k, v]) => [k, { longitude: v, sign: signFromLongitude(v).name, degree: v % 30 }])),
  houses: { cusps: Array.from({ length: 12 }, (_, i) => 180 + i * 30), ascendant: 193.5, midheaven: 104.2 },
  metadata: { timezone: 'Asia/Kolkata', city: 'Sample' },
};
