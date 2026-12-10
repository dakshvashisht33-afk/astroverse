// Shapes of the AstroVerse API responses (FastAPI backend).

export type Dignity =
  | 'Exalted' | 'Own sign' | 'Friendly sign' | 'Neutral sign' | 'Enemy sign' | 'Debilitated' | 'Not classified' | string;

export interface PlanetPosition {
  longitude: number;
  sign: string;
  sign_index?: number;
  degree: number;
  dignity?: Dignity;
}

/** GET /chart/natal/{id}: sidereal (Lahiri) positions, whole-sign houses. */
export interface ChartData {
  profile_label: string;
  planets: Record<string, PlanetPosition>;
  /** null when the birth time is unknown. */
  houses: { cusps: number[]; ascendant: number; midheaven: number } | null;
  metadata: {
    timezone: string;
    city: string;
    time_unknown?: boolean;
    zodiac?: string;
    ayanamsha?: string;
    house_system?: string;
  };
}

export interface BirthProfile {
  id: string;
  label: string;
  dob: string;
  tob: string;
  tob_unknown: boolean;
  birth_city: string;
  latitude: number;
  longitude: number;
  timezone: string;
}

/** GET /timing/daily */
export interface TimingWindow {
  name: string;
  type: 'favorable' | 'caution' | string;
  start: string;
  end: string;
  description: string;
}
export interface Choghadiya {
  period: 'Day' | 'Night';
  name: string;
  quality: 'favorable' | 'mixed' | 'unfavorable';
  start: string;
  end: string;
  date_offset: number;
}
export interface TimingData {
  date: string;
  timezone: string;
  solar_events: { sunrise: string; sunset: string };
  daylight_minutes: number;
  panchang?: { weekday: string; tithi: string; nakshatra: string; yoga: string; karana: string; as_of?: string };
  choghadiya: Choghadiya[];
  windows: TimingWindow[];
  approximate?: boolean;
  method?: string;
  notice?: string;
}

/** GET /chart/transits/{id} */
export interface TransitData {
  current_sky: Record<string, PlanetPosition>;
  active_aspects: { planet: string; aspect: string; type: string }[];
  time_unknown?: boolean;
  timestamp: string;
}

/** GET /varga/charts/{id} → charts["9"] etc. */
export interface VargaPlacement {
  longitude: number;
  sign: string;
  sign_index: number;
  degree: number;
  house: number | null;
  dignity: string;
}
export interface VargaChart {
  division: number;
  name: string;
  brief: string;
  planets: Record<string, VargaPlacement>;
  lagna_sign_index: number | null;
  lagna_sign: string | null;
  lagna_degree: number | null;
}
export interface VargaCharts {
  profile_label: string;
  charts: Record<string, VargaChart>;
  metadata?: Record<string, unknown>;
}

/** GET /horoscope/personalized/{id}/{period} */
export interface HoroscopeSection { topic: string; content: string; word_count?: number }
export interface Horoscope {
  period: Period;
  title: string;
  date_range: string;
  sections?: HoroscopeSection[];
  overview?: string;
  months?: { month: string; content: string; word_count?: number }[];
  word_count?: number;
  personalized?: boolean;
  method?: string;
  notice?: string;
}

export type Period = 'daily' | 'tomorrow' | 'weekly' | 'monthly' | 'yearly';

/** GET /chart/advanced/{id}. Large and loosely typed: each tool reads what it needs. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AdvancedData = Record<string, any> & {
  time_unknown?: boolean;
  planet_insights?: PlanetInsight[];
  vimshottari?: {
    birth_nakshatra?: { name: string; pada?: number; lord?: string };
    periods: DashaPeriod[];
    current?: DashaPeriod & { antardashas?: DashaPeriod[] };
    method?: string;
  };
};

export interface DashaPeriod { lord: string; start: string; end: string; years?: number; sign?: string }

export interface PlanetInsight {
  planet: string;
  sign: string;
  degree: number;
  house: number | null;
  dignity: string;
  owned_houses?: number[];
  potential?: string;
  potential_factors?: string[];
  insight?: string;
  activation_periods?: { period: string; start: string; end: string; status?: string }[];
}
