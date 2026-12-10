import { Briefcase, Coins, Heart, HeartPulse, Sparkle, type LucideIcon } from 'lucide-react';

/** Icon and colour for each topic the backend writes about. */
export const TOPIC: Record<string, { icon: LucideIcon; tone: string }> = {
  love: { icon: Heart, tone: 'text-rose bg-rose/[0.12]' },
  finance: { icon: Coins, tone: 'text-earth bg-earth/[0.14]' },
  career: { icon: Briefcase, tone: 'text-accent bg-accent/[0.12]' },
  wellbeing: { icon: HeartPulse, tone: 'text-sage bg-sage/[0.12]' },
  health: { icon: HeartPulse, tone: 'text-sage bg-sage/[0.12]' },
  spirituality: { icon: Sparkle, tone: 'text-lavender bg-lavender/[0.12]' },
};
export const topicMeta = (topic: string) => TOPIC[topic.toLowerCase()] ?? { icon: Sparkle, tone: 'text-sky bg-sky/[0.12]' };

/** First sentence of a section, for previews. */
export const firstSentence = (text: string) => (text.match(/^.*?[.!?](\s|$)/)?.[0] ?? text).trim();
