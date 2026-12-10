// Plain-language astrology knowledge used across the app: tooltips, search,
// the Learn guide and every explanation on the chart pages.

export type Element = 'fire' | 'earth' | 'air' | 'water';

export interface SignInfo {
  id: string;
  name: string;
  glyph: string;
  /** Approximate dates the Sun is in this sign in the sidereal (Vedic) zodiac. */
  dates: string;
  element: Element;
  modality: 'Cardinal' | 'Fixed' | 'Mutable';
  ruler: string;
  keywords: string[];
  plain: string;
}

const T = '︎'; // force text (not emoji) rendering of glyphs

export const SIGNS: SignInfo[] = [
  { id: 'aries', name: 'Aries', glyph: '♈' + T, dates: 'Apr 14 – May 14', element: 'fire', modality: 'Cardinal', ruler: 'Mars',
    keywords: ['bold', 'direct', 'pioneering'], plain: 'Starts things. Energetic, competitive and honest, sometimes impatient.' },
  { id: 'taurus', name: 'Taurus', glyph: '♉' + T, dates: 'May 15 – Jun 14', element: 'earth', modality: 'Fixed', ruler: 'Venus',
    keywords: ['steady', 'sensual', 'loyal'], plain: 'Builds things that last. Values comfort, beauty and security; can be stubborn.' },
  { id: 'gemini', name: 'Gemini', glyph: '♊' + T, dates: 'Jun 15 – Jul 16', element: 'air', modality: 'Mutable', ruler: 'Mercury',
    keywords: ['curious', 'witty', 'adaptable'], plain: 'Collects ideas and people. Talkative and quick, easily bored.' },
  { id: 'cancer', name: 'Cancer', glyph: '♋' + T, dates: 'Jul 17 – Aug 16', element: 'water', modality: 'Cardinal', ruler: 'Moon',
    keywords: ['caring', 'protective', 'intuitive'], plain: 'Looks after others. Deeply feeling and home-loving; guards its soft side.' },
  { id: 'leo', name: 'Leo', glyph: '♌' + T, dates: 'Aug 17 – Sep 16', element: 'fire', modality: 'Fixed', ruler: 'Sun',
    keywords: ['warm', 'expressive', 'proud'], plain: 'Wants to shine and be seen. Generous and creative; needs appreciation.' },
  { id: 'virgo', name: 'Virgo', glyph: '♍' + T, dates: 'Sep 17 – Oct 17', element: 'earth', modality: 'Mutable', ruler: 'Mercury',
    keywords: ['precise', 'helpful', 'analytical'], plain: 'Improves things. Practical and detail-minded; can be self-critical.' },
  { id: 'libra', name: 'Libra', glyph: '♎' + T, dates: 'Oct 18 – Nov 16', element: 'air', modality: 'Cardinal', ruler: 'Venus',
    keywords: ['fair', 'charming', 'diplomatic'], plain: 'Seeks balance and partnership. Graceful and fair-minded; can be indecisive.' },
  { id: 'scorpio', name: 'Scorpio', glyph: '♏' + T, dates: 'Nov 17 – Dec 15', element: 'water', modality: 'Fixed', ruler: 'Mars',
    keywords: ['intense', 'private', 'transformative'], plain: 'Goes deep. Passionate, perceptive and loyal; slow to trust.' },
  { id: 'sagittarius', name: 'Sagittarius', glyph: '♐' + T, dates: 'Dec 16 – Jan 14', element: 'fire', modality: 'Mutable', ruler: 'Jupiter',
    keywords: ['adventurous', 'optimistic', 'frank'], plain: 'Explores the world and big ideas. Free-spirited and blunt.' },
  { id: 'capricorn', name: 'Capricorn', glyph: '♑' + T, dates: 'Jan 15 – Feb 12', element: 'earth', modality: 'Cardinal', ruler: 'Saturn',
    keywords: ['ambitious', 'disciplined', 'responsible'], plain: 'Climbs steadily toward goals. Serious and reliable; can be hard on itself.' },
  { id: 'aquarius', name: 'Aquarius', glyph: '♒' + T, dates: 'Feb 13 – Mar 14', element: 'air', modality: 'Fixed', ruler: 'Saturn',
    keywords: ['original', 'independent', 'humane'], plain: 'Thinks differently and cares about the group. Inventive; can seem detached.' },
  { id: 'pisces', name: 'Pisces', glyph: '♓' + T, dates: 'Mar 15 – Apr 13', element: 'water', modality: 'Mutable', ruler: 'Jupiter',
    keywords: ['imaginative', 'compassionate', 'dreamy'], plain: 'Feels everything. Artistic and kind; needs boundaries.' },
];

export const signByName = (name?: string) => SIGNS.find((s) => s.name.toLowerCase() === (name ?? '').toLowerCase());
export const signFromLongitude = (lon: number) => SIGNS[Math.floor((((lon % 360) + 360) % 360) / 30)];

export interface PlanetInfo {
  id: string;
  name: string;
  glyph: string;
  represents: string;
  plain: string;
  cycle: string;
}

export const PLANETS: PlanetInfo[] = [
  { id: 'sun', name: 'Sun', glyph: '☉' + T, represents: 'Identity & purpose', cycle: '1 year around the zodiac',
    plain: 'Your core self: what drives you and makes you feel alive. This is your “star sign”.' },
  { id: 'moon', name: 'Moon', glyph: '☽' + T, represents: 'Emotions & needs', cycle: '≈ 28 days',
    plain: 'How you feel, what comforts you, and how you react before you think.' },
  { id: 'mercury', name: 'Mercury', glyph: '☿' + T, represents: 'Mind & communication', cycle: '≈ 1 year',
    plain: 'How you think, learn, speak and write.' },
  { id: 'venus', name: 'Venus', glyph: '♀' + T, represents: 'Love & values', cycle: '≈ 1 year',
    plain: 'What you find beautiful, how you love, and what you value — including money.' },
  { id: 'mars', name: 'Mars', glyph: '♂' + T, represents: 'Drive & courage', cycle: '≈ 2 years',
    plain: 'How you go after what you want, handle conflict and use your energy.' },
  { id: 'jupiter', name: 'Jupiter', glyph: '♃' + T, represents: 'Growth & luck', cycle: '≈ 12 years',
    plain: 'Where life expands, opportunities appear and you feel optimistic.' },
  { id: 'saturn', name: 'Saturn', glyph: '♄' + T, represents: 'Discipline & lessons', cycle: '≈ 29 years',
    plain: 'Where you face limits, work hard and build lasting maturity.' },
  { id: 'uranus', name: 'Uranus', glyph: '♅' + T, represents: 'Change & freedom', cycle: '≈ 84 years',
    plain: 'Sudden change, rebellion and originality. Shapes whole generations.' },
  { id: 'neptune', name: 'Neptune', glyph: '♆' + T, represents: 'Dreams & intuition', cycle: '≈ 165 years',
    plain: 'Imagination, spirituality and illusion. Shapes whole generations.' },
  { id: 'pluto', name: 'Pluto', glyph: '♇' + T, represents: 'Power & transformation', cycle: '≈ 248 years',
    plain: 'Deep endings and rebirths. Shapes whole generations.' },
  { id: 'rahu', name: 'Rahu', glyph: '☊' + T, represents: 'Desire & ambition', cycle: '≈ 18 years (moves backwards)',
    plain: 'The Moon’s north node, a “shadow planet” in Vedic astrology. Shows where you hunger for more and chase the new.' },
  { id: 'ketu', name: 'Ketu', glyph: '☋' + T, represents: 'Letting go & insight', cycle: '≈ 18 years (moves backwards)',
    plain: 'The Moon’s south node, always opposite Rahu. Shows natural gifts from the past and where you detach.' },
];

/** Short Vedic names shown next to planets. */
export const GRAHA: Record<string, string> = {
  Sun: 'Surya', Moon: 'Chandra', Mars: 'Mangal', Mercury: 'Budh', Jupiter: 'Guru', Venus: 'Shukra', Saturn: 'Shani', Rahu: 'Rahu', Ketu: 'Ketu',
};

/** Plain meaning of the dignity label the backend gives each planet. */
export const DIGNITY: Record<string, { label: string; tone: 'strong' | 'good' | 'neutral' | 'weak'; plain: string }> = {
  Exalted: { label: 'Exalted', tone: 'strong', plain: 'At its very best: this planet works with full strength here.' },
  'Own sign': { label: 'Own sign', tone: 'strong', plain: 'At home: confident and reliable.' },
  'Friendly sign': { label: 'Friendly', tone: 'good', plain: 'A guest with friends: comfortable and supported.' },
  'Neutral sign': { label: 'Neutral', tone: 'neutral', plain: 'Neither helped nor hindered by its sign.' },
  'Enemy sign': { label: 'Uneasy', tone: 'weak', plain: 'In unfriendly territory: results may need more effort.' },
  Debilitated: { label: 'Debilitated', tone: 'weak', plain: 'At its weakest: its themes may feel harder or delayed.' },
  'Not classified': { label: '—', tone: 'neutral', plain: 'Rahu and Ketu are not given a sign dignity in this system.' },
};

export const planetByName = (name?: string) => PLANETS.find((p) => p.name.toLowerCase() === (name ?? '').toLowerCase());

export interface HouseInfo {
  n: number;
  area: string;
  plain: string;
}

export const HOUSES: HouseInfo[] = [
  { n: 1, area: 'Self & appearance', plain: 'How you come across, your body and first impressions.' },
  { n: 2, area: 'Money & possessions', plain: 'Income, belongings, and what makes you feel secure.' },
  { n: 3, area: 'Communication & siblings', plain: 'Everyday talk, learning, short trips, brothers and sisters.' },
  { n: 4, area: 'Home & family', plain: 'Your roots, parents, home life and inner foundation.' },
  { n: 5, area: 'Creativity & romance', plain: 'Fun, dating, children, hobbies and self-expression.' },
  { n: 6, area: 'Work & health', plain: 'Daily routines, your job, habits and wellbeing.' },
  { n: 7, area: 'Partnerships', plain: 'Marriage, close partners and one-to-one relationships.' },
  { n: 8, area: 'Shared resources & change', plain: 'Intimacy, joint money, inheritance and deep transformation.' },
  { n: 9, area: 'Travel & beliefs', plain: 'Higher learning, philosophy, faith and long journeys.' },
  { n: 10, area: 'Career & reputation', plain: 'Your public role, ambitions and life direction.' },
  { n: 11, area: 'Friends & hopes', plain: 'Friendships, communities and long-term wishes.' },
  { n: 12, area: 'Rest & the unseen', plain: 'Solitude, the subconscious, endings and spiritual retreat.' },
];

export type AspectTone = 'harmonious' | 'challenging' | 'intense';

export interface AspectInfo {
  id: string;
  name: string;
  angle: number;
  symbol: string;
  tone: AspectTone;
  plain: string;
}

export const ASPECTS: AspectInfo[] = [
  { id: 'conjunction', name: 'Conjunction', angle: 0, symbol: '☌' + T, tone: 'intense',
    plain: 'Two planets side by side. Their energies merge and get louder.' },
  { id: 'sextile', name: 'Sextile', angle: 60, symbol: '⚹' + T, tone: 'harmonious',
    plain: 'A friendly link. An opportunity that works if you act on it.' },
  { id: 'square', name: 'Square', angle: 90, symbol: '□' + T, tone: 'challenging',
    plain: 'Tension between two parts of you. Uncomfortable, but it pushes growth.' },
  { id: 'trine', name: 'Trine', angle: 120, symbol: '△' + T, tone: 'harmonious',
    plain: 'Natural flow and ease. Talents that come without effort.' },
  { id: 'opposition', name: 'Opposition', angle: 180, symbol: '☍' + T, tone: 'challenging',
    plain: 'A tug-of-war between two sides that need balancing.' },
];

export const aspectByName = (name?: string) => ASPECTS.find((a) => a.name.toLowerCase() === (name ?? '').toLowerCase());

/** Same rule the backend uses: major aspects within a 5° orb. */
export function findAspect(a: number, b: number, orb = 5): AspectInfo | undefined {
  let diff = Math.abs(a - b) % 360;
  if (diff > 180) diff = 360 - diff;
  return ASPECTS.find((x) => Math.abs(diff - x.angle) <= orb);
}

export interface VargaInfo {
  d: number;
  sanskrit: string;
  area: string;
  icon: string; // lucide icon name, resolved in the UI
  plain: string;
}

// Divisional ("varga") charts from Vedic astrology, described by the life area they focus on.
export const VARGAS: VargaInfo[] = [
  { d: 1, sanskrit: 'Rashi', area: 'Life overview', icon: 'Sparkles', plain: 'Your main birth chart: body, personality and the overall path of life.' },
  { d: 2, sanskrit: 'Hora', area: 'Wealth & savings', icon: 'Coins', plain: 'Money you earn and keep, and your attitude to resources.' },
  { d: 3, sanskrit: 'Drekkana', area: 'Siblings & courage', icon: 'Users', plain: 'Brothers and sisters, initiative and the courage to act.' },
  { d: 4, sanskrit: 'Chaturthamsa', area: 'Home & property', icon: 'Home', plain: 'Houses, land, fixed assets and your sense of being settled.' },
  { d: 7, sanskrit: 'Saptamsa', area: 'Children & creativity', icon: 'Baby', plain: 'Children, grandchildren and what you create that outlives you.' },
  { d: 9, sanskrit: 'Navamsa', area: 'Marriage & inner strength', icon: 'HeartHandshake', plain: 'Partnership, marriage and the strength your planets show as you mature.' },
  { d: 10, sanskrit: 'Dashamsa', area: 'Career & status', icon: 'Briefcase', plain: 'Profession, achievements and how the public sees your work.' },
  { d: 12, sanskrit: 'Dwadashamsa', area: 'Parents & ancestry', icon: 'Trees', plain: 'Your relationship with parents and what you inherit from your family line.' },
  { d: 16, sanskrit: 'Shodashamsa', area: 'Comforts & happiness', icon: 'Sofa', plain: 'Vehicles, home comforts, luxuries and everyday contentment.' },
  { d: 20, sanskrit: 'Vimshamsa', area: 'Spiritual life', icon: 'Flower2', plain: 'Devotion, meditation and spiritual progress.' },
  { d: 24, sanskrit: 'Chaturvimshamsa', area: 'Learning & education', icon: 'GraduationCap', plain: 'Studies, knowledge and academic success.' },
  { d: 27, sanskrit: 'Saptavimshamsa', area: 'Strengths & weaknesses', icon: 'Dumbbell', plain: 'Your natural stamina and where you are strong or vulnerable.' },
  { d: 30, sanskrit: 'Trimshamsa', area: 'Challenges', icon: 'Mountain', plain: 'Difficulties and misfortunes, and how you meet them.' },
  { d: 40, sanskrit: 'Khavedamsa', area: 'Luck from your mother’s side', icon: 'Clover', plain: 'Auspicious and inauspicious effects, traditionally via the maternal line.' },
  { d: 45, sanskrit: 'Akshavedamsa', area: 'Character & conduct', icon: 'Scale', plain: 'Overall character, values and conduct, traditionally via the paternal line.' },
  { d: 60, sanskrit: 'Shashtiamsa', area: 'Past karma', icon: 'Infinity', plain: 'The most detailed chart: karma carried in from the past. Needs an exact birth time.' },
];

export function vargaLongitude(longitude: number, division: number) {
  return (longitude * division) % 360;
}

export interface TimingInfo {
  id: string;
  name: string;
  type: 'auspicious' | 'inauspicious';
  goodFor?: string[];
  avoid?: string[];
  plain: string;
}

export const TIMING: TimingInfo[] = [
  { id: 'abhijit', name: 'Abhijit Muhurta', type: 'auspicious',
    goodFor: ['Starting something new', 'Signing documents', 'Important calls & interviews'],
    plain: 'The “victorious moment” around local midday. Considered the most favourable window of the day.' },
  { id: 'rahu-kaal', name: 'Rahu Kaal', type: 'inauspicious',
    avoid: ['Launching projects', 'Big purchases', 'Starting a journey'],
    plain: 'A window of about 90 minutes each day linked to Rahu. Routine tasks are fine; avoid fresh starts.' },
  { id: 'yamaganda', name: 'Yamaganda', type: 'inauspicious',
    avoid: ['New beginnings', 'Travel'],
    plain: 'Another daily window traditionally avoided for new starts.' },
  { id: 'gulika', name: 'Gulika Kaal', type: 'inauspicious',
    avoid: ['Anything you don’t want to repeat'],
    plain: 'Whatever is done now is said to recur, so it suits repeat-worthy things and is poor for losses or debts.' },
  { id: 'choghadiya', name: 'Choghadiya', type: 'auspicious',
    goodFor: ['Picking a good hour for errands, travel or purchases'],
    plain: 'Day and night are each split into 8 parts. Shubh, Labh, Amrit and Char are good; Udveg, Rog and Kaal are best avoided.' },
];

export const timingByName = (name?: string) => {
  const n = (name ?? '').toLowerCase().replace('muhurat', 'muhurta');
  return TIMING.find((t) => t.name.toLowerCase() === n.replace('muhurtaa', 'muhurta'));
};

export interface GlossaryTerm {
  id: string;
  term: string;
  short: string;
  long?: string;
  aka?: string[];
}

export const GLOSSARY: GlossaryTerm[] = [
  { id: 'birth-chart', term: 'Birth chart', aka: ['natal chart', 'kundli', 'horoscope chart'],
    short: 'A map of where the Sun, Moon and planets were at the exact moment and place you were born.',
    long: 'Astrologers read it like a fingerprint: each planet sits in a sign (its style) and a house (the life area it affects).' },
  { id: 'sun-sign', term: 'Sun sign', aka: ['star sign', 'zodiac sign'],
    short: 'The sign the Sun was in when you were born — what most people call their “star sign”.',
    long: 'AstroVerse uses the Vedic (sidereal) zodiac, which sits about 24° behind the Western one. So your Sun sign here is often one sign earlier than the one in magazines. Both are “right”; they measure from different starting points.' },
  { id: 'moon-sign', term: 'Moon sign', aka: ['rashi'],
    short: 'The sign the Moon was in at birth. Describes your emotional nature. Vedic astrology treats it as your main sign.' },
  { id: 'ascendant', term: 'Rising sign', aka: ['ascendant', 'lagna', 'asc'],
    short: 'The sign rising on the eastern horizon at your birth. It shapes first impressions and sets up your houses.',
    long: 'It changes about every two hours, which is why an accurate birth time matters.' },
  { id: 'midheaven', term: 'Midheaven', aka: ['MC', 'medium coeli'],
    short: 'The highest point of your chart. Linked to career, reputation and long-term direction.' },
  { id: 'big-three', term: 'Big three',
    short: 'Your Sun, Moon and Rising signs together — the quickest snapshot of a chart.' },
  { id: 'house', term: 'House', aka: ['bhava'],
    short: 'One of 12 slices of the chart, each covering a life area such as money, home or career.' },
  { id: 'sign', term: 'Zodiac sign',
    short: 'One of 12 equal 30° sections of the sky. A planet’s sign describes the style in which it acts.' },
  { id: 'aspect', term: 'Aspect',
    short: 'An angle between two planets. Some angles flow easily, others create tension.' },
  { id: 'orb', term: 'Orb',
    short: 'How close to exact an aspect must be to count. AstroVerse uses about 3–5° depending on the tool.' },
  { id: 'transit', term: 'Transit', aka: ['gochar'],
    short: 'Where a planet is in the sky right now, and how that touches your birth chart.' },
  { id: 'degree', term: 'Degree',
    short: 'Each sign spans 30°. A planet at 0° has just entered a sign; at 29° it is about to leave.' },
  { id: 'element', term: 'Element',
    short: 'Fire (action), Earth (practical), Air (ideas) and Water (feelings). Each sign belongs to one.' },
  { id: 'modality', term: 'Modality', aka: ['quality'],
    short: 'Cardinal signs start things, Fixed signs sustain them, Mutable signs adapt and change them.' },
  { id: 'ruler', term: 'Ruling planet', aka: ['lord'],
    short: 'The planet that “owns” a sign and shares its character, e.g. Venus rules Taurus and Libra.' },
  { id: 'varga', term: 'Divisional chart', aka: ['varga', 'D-chart', 'D9', 'D10'],
    short: 'A Vedic technique that zooms into one life area (like marriage or career) by dividing each sign into smaller parts.' },
  { id: 'vedic', term: 'Vedic astrology', aka: ['jyotish', 'sidereal'],
    short: 'The traditional Indian system. It emphasises the Moon sign, divisional charts and daily timing.' },
  { id: 'western', term: 'Western astrology', aka: ['tropical'],
    short: 'The system most common in Europe and America, centred on the Sun sign and psychology.' },
  { id: 'tropical', term: 'Tropical zodiac',
    short: 'Zodiac tied to the seasons (Aries begins at the spring equinox). Used by Western astrology; shown in AstroVerse’s “Western system” tool.' },
  { id: 'sidereal', term: 'Sidereal zodiac', aka: ['nirayana', 'Lahiri', 'ayanamsha'],
    short: 'Zodiac tied to the fixed stars, used in Vedic astrology and in AstroVerse’s main charts. The Lahiri ayanamsha sets the ~24° offset from the Western zodiac.' },
  { id: 'whole-sign', term: 'Whole-sign houses',
    short: 'The traditional Vedic way of dividing a chart: the rising sign is the 1st house, the next sign the 2nd, and so on.' },
  { id: 'retrograde', term: 'Retrograde',
    short: 'When a planet appears to move backwards from Earth. Traditionally a time to review rather than start.' },
  { id: 'muhurat', term: 'Muhurat',
    short: 'An auspicious time window for beginning something important.' },
  { id: 'rahu', term: 'Rahu & Ketu', aka: ['lunar nodes'],
    short: 'The two points where the Moon’s path crosses the Sun’s. Vedic astrology treats them as shadow planets.' },
  { id: 'dasha', term: 'Dasha',
    aka: ['mahadasha', 'antardasha', 'vimshottari'],
    short: 'A Vedic timeline that divides life into planetary periods. The big period (Mahadasha) lasts years; sub-periods (Antardasha) last months.' },
  { id: 'nakshatra', term: 'Nakshatra', aka: ['lunar mansion', 'birth star'],
    short: 'One of 27 star groups the Moon passes through. Your birth nakshatra (where the Moon was) starts your dasha timeline.' },
  { id: 'panchang', term: 'Panchang', aka: ['tithi', 'yoga', 'karana', 'vara'],
    short: 'The Vedic almanac for a day: weekday (vara), lunar day (tithi), Moon’s star (nakshatra), yoga and karana.' },
  { id: 'chart-yoga', term: 'Yoga (in a chart)', aka: ['raja yoga', 'dhana yoga'],
    short: 'A special combination of planets that traditionally signals a talent or life theme. A pattern to look into, not a promise.' },
  { id: 'dosha', term: 'Dosha', aka: ['mangal dosha', 'manglik', 'kaal sarpa', 'sade sati'],
    short: 'A traditional warning pattern, such as Mangal Dosha (Mars placement) or Sade Sati (Saturn passing over your Moon). Often softened by other factors.' },
  { id: 'dignity', term: 'Dignity', aka: ['exalted', 'debilitated', 'own sign'],
    short: 'How comfortable a planet is in its sign: exalted (best), own sign, friendly, neutral, enemy, debilitated (weakest).' },
  { id: 'ashtakoota', term: 'Ashtakoota (guna milan)', aka: ['kundli matching', 'gun milan', '36 gunas'],
    short: 'The traditional 8-part compatibility check scored out of 36. 18 or more is the usual traditional threshold.' },
  { id: 'numerology', term: 'Numerology', aka: ['life path', 'name number'],
    short: 'A separate tradition that reduces names and birth dates to single digits, each with a meaning.' },
];

export const termById = (id: string) => GLOSSARY.find((g) => g.id === id);

export const ELEMENT_LABEL: Record<Element, { name: string; plain: string }> = {
  fire: { name: 'Fire', plain: 'Action, passion, confidence' },
  earth: { name: 'Earth', plain: 'Practical, grounded, patient' },
  air: { name: 'Air', plain: 'Ideas, talk, connection' },
  water: { name: 'Water', plain: 'Feeling, intuition, empathy' },
};

/** Which house (1–12) a longitude falls in, given 12 cusp longitudes. */
export function houseOf(longitude: number, cusps: number[]): number {
  if (!cusps || cusps.length < 12) return 0;
  const norm = (x: number) => ((x % 360) + 360) % 360;
  for (let i = 0; i < 12; i++) {
    const start = norm(cusps[i]);
    const end = norm(cusps[(i + 1) % 12]);
    const span = norm(end - start);
    if (norm(longitude - start) < span) return i + 1;
  }
  return 1;
}

export const ordinal = (n: number) => {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
};

export const formatDegree = (deg: number) => {
  const d = Math.floor(deg);
  const m = Math.floor((deg - d) * 60);
  return `${d}°${String(m).padStart(2, '0')}′`;
};
