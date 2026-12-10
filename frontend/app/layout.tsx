import type { Metadata, Viewport } from 'next';
import { DM_Sans, Fraunces } from 'next/font/google';
import { AstroProvider } from '@/lib/data';
import { LanguageProvider } from '@/lib/i18n';
import { themeScript } from '@/components/ThemeToggle';
import './globals.css';

const display = Fraunces({ subsets: ['latin'], variable: '--font-display', axes: ['opsz', 'SOFT'] });
const sans = DM_Sans({ subsets: ['latin'], variable: '--font-sans' });

export const metadata: Metadata = {
  title: { default: 'AstroVerse — your birth chart, explained simply', template: '%s · AstroVerse' },
  description: 'Your Vedic birth chart, daily muhurat, horoscopes, kundli matching and an AI astrologer, explained in plain language.',
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#110F1B' },
    { media: '(prefers-color-scheme: light)', color: '#F8F4ED' },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" className={`${display.variable} ${sans.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <LanguageProvider>
          <AstroProvider>{children}</AstroProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
