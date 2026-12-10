'use client';

import { Moon, SunMedium } from 'lucide-react';
import { useEffect, useState } from 'react';
import clsx from 'clsx';

type Theme = 'dark' | 'light';

export default function ThemeToggle({ className, withLabel }: { className?: string; withLabel?: boolean }) {
  const [theme, setTheme] = useState<Theme>('dark');

  useEffect(() => {
    setTheme((document.documentElement.dataset.theme as Theme) || 'dark');
  }, []);

  const toggle = () => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('astroverse.theme', next); } catch { /* storage unavailable */ }
  };

  const Icon = theme === 'dark' ? SunMedium : Moon;
  return (
    <button onClick={toggle} className={clsx('btn-ghost !px-3', className)}
      aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
      <Icon className="h-4 w-4" />
      {withLabel && <span>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>}
    </button>
  );
}

// Runs before paint to apply the saved theme without a flash.
export const themeScript = `try{var t=localStorage.getItem('astroverse.theme');if(t)document.documentElement.dataset.theme=t;}catch(e){}`;
