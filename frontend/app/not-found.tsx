import Link from 'next/link';
import Starfield from '@/components/Starfield';

export default function NotFound() {
  return (
    <div className="relative grid min-h-screen place-items-center overflow-hidden px-6 text-center">
      <Starfield className="opacity-50" />
      <div className="relative">
        <p className="font-display text-7xl text-accent">404</p>
        <h1 className="h-display mt-3 text-3xl">This corner of the sky is empty.</h1>
        <p className="mt-2 text-muted">The page you’re looking for doesn’t exist.</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/dashboard" className="btn-primary">Go to Today</Link>
          <Link href="/" className="btn-ghost">Home</Link>
        </div>
      </div>
    </div>
  );
}
