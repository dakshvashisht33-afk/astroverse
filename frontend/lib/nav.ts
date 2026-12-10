import {
  BookOpen, CalendarClock, CircleDot, Compass, Gem, Hash, HeartHandshake, Hourglass, LayoutGrid,
  MessageCircleQuestion, Orbit, Sun, UserPlus, Wrench,
  type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  href: string;
  label: string;
  hint: string;
  icon: LucideIcon;
  keywords?: string[];
}

export interface NavGroup {
  title: string;
  items: NavItem[];
}

// One source of truth for the sidebar, the mobile menu, search and the landing page.
export const NAV: NavGroup[] = [
  {
    title: 'Your chart',
    items: [
      { href: '/dashboard', label: 'Today', hint: 'Your daily overview', icon: Sun, keywords: ['home', 'dashboard', 'overview', 'big three'] },
      { href: '/chart', label: 'Birth chart', hint: 'Your kundli, planet by planet', icon: CircleDot, keywords: ['natal', 'kundli', 'janam kundali', 'lagna', 'wheel', 'houses', 'planets', 'yoga', 'north indian', 'south indian'] },
      { href: '/life-areas', label: 'Life areas', hint: 'Zoom into love, career, family…', icon: LayoutGrid, keywords: ['divisional', 'varga', 'shodashvarga', 'd9', 'd10', 'navamsa', 'marriage', 'career'] },
      { href: '/periods', label: 'Life chapters', hint: 'Which planet rules this phase', icon: Hourglass, keywords: ['dasha', 'mahadasha', 'antardasha', 'vimshottari', 'yogini', 'timeline', 'period'] },
    ],
  },
  {
    title: 'Timing & forecasts',
    items: [
      { href: '/timing', label: 'Day timing', hint: 'Best and worst hours today', icon: CalendarClock, keywords: ['muhurat', 'muhurta', 'rahu kaal', 'choghadiya', 'auspicious', 'panchang', 'tithi', 'sunrise'] },
      { href: '/horoscope', label: 'Horoscope', hint: 'Today to the whole year', icon: Compass, keywords: ['forecast', 'rashifal', 'daily', 'weekly', 'monthly', 'yearly', 'prediction'] },
      { href: '/sky', label: 'Sky right now', hint: 'Today’s planets vs. your chart', icon: Orbit, keywords: ['transits', 'gochar', 'current', 'aspects', 'sade sati'] },
    ],
  },
  {
    title: 'People & numbers',
    items: [
      { href: '/match', label: 'Match', hint: 'Compare two birth charts', icon: HeartHandshake, keywords: ['compatibility', 'kundli milan', 'guna milan', 'ashtakoota', 'marriage', 'partner', 'manglik'] },
      { href: '/numerology', label: 'Numerology', hint: 'Your name and life-path numbers', icon: Hash, keywords: ['numbers', 'life path', 'name number', 'pythagorean'] },
    ],
  },
  {
    title: 'Guidance',
    items: [
      { href: '/ask', label: 'Ask Astro AI', hint: 'Ask anything in plain words', icon: MessageCircleQuestion, keywords: ['ai', 'chat', 'question', 'reading', 'gemini'] },
      { href: '/tools', label: 'Expert tools', hint: '18 classical tables & charts', icon: Wrench, keywords: ['ashtakavarga', 'kp', 'chalit', 'shadbala', 'lal kitab', 'sarvatobhadra', 'char dasha', 'friendship', 'western', 'dosha'] },
      { href: '/learn', label: 'Learn astrology', hint: 'Simple guide & glossary', icon: BookOpen, keywords: ['guide', 'glossary', 'help', 'beginner', 'meaning'] },
    ],
  },
];

export const EXTRA_NAV: NavItem[] = [
  { href: '/pricing', label: 'Plans', hint: 'Free, Plus and Pro', icon: Gem, keywords: ['pricing', 'upgrade', 'subscription', 'premium'] },
  { href: '/onboarding', label: 'Add a person', hint: 'Make a chart for someone else', icon: UserPlus, keywords: ['new profile', 'partner', 'friend', 'family', 'birth details'] },
];

export const ALL_NAV: NavItem[] = [...NAV.flatMap((g) => g.items), ...EXTRA_NAV];
