import clsx from 'clsx';

// Deterministic pseudo-random stars so server and client render identically.
// Rounded to 3 decimals because Math.sin can differ in the last digits between Node and the browser.
const rand = (seed: number) => { const x = Math.sin(seed * 9301 + 49297) * 233280; return Math.round((x - Math.floor(x)) * 1000) / 1000; };
const STARS = Array.from({ length: 70 }, (_, i) => ({
  x: Math.round(rand(i + 1) * 1000) / 10, y: Math.round(rand(i + 101) * 1000) / 10,
  r: Math.round((rand(i + 201) * 1.1 + 0.3) * 100) / 100, d: Math.round(rand(i + 301) * 40) / 10,
}));

export default function Starfield({ className }: { className?: string }) {
  return (
    <svg aria-hidden className={clsx('pointer-events-none absolute inset-0 h-full w-full', className)} preserveAspectRatio="none">
      {STARS.map((s, i) => (
        <circle key={i} cx={`${s.x}%`} cy={`${s.y}%`} r={s.r} fill="rgb(var(--ink))"
          className="animate-twinkle" style={{ animationDelay: `${s.d}s` }} />
      ))}
    </svg>
  );
}
