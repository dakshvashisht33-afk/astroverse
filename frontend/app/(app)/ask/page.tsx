'use client';

import Link from 'next/link';
import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import clsx from 'clsx';
import { Briefcase, Heart, RotateCcw, Send, ShieldCheck, Sparkles, Sun } from 'lucide-react';
import { LogoMark } from '@/components/Logo';
import { PageHeader } from '@/components/ui';
import api, { errorMessage, isOffline } from '@/lib/api';
import { useAstro } from '@/lib/data';
import { useLanguage } from '@/lib/i18n';

type Msg = { role: 'user' | 'assistant'; text: string; tone?: 'error' | 'upgrade'; factors?: string[] };

function inline(text: string, key: string) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith('**') && part.endsWith('**')
      ? <strong key={`${key}-${i}`} className="font-semibold text-ink">{part.slice(2, -2)}</strong>
      : <span key={`${key}-${i}`}>{part.replace(/\*([^*]+)\*/g, '$1')}</span>);
}

/** Renders the AI's light Markdown (headings, bullets, numbered lists, bold). */
function Reply({ text }: { text: string }) {
  return (
    <div className="space-y-2.5">
      {text.split(/\r?\n/).map((raw, i) => {
        const line = raw.trim();
        if (!line) return null;
        const h = line.match(/^#{1,3}\s+(.+)/);
        if (h) return <p key={i} className="pt-1 font-display text-lg text-ink">{inline(h[1], `h${i}`)}</p>;
        const b = line.match(/^[-*•]\s+(.+)/);
        if (b) return <p key={i} className="flex gap-2"><span className="text-accent">•</span><span className="flex-1">{inline(b[1], `b${i}`)}</span></p>;
        const n = line.match(/^(\d+)[.)]\s+(.+)/);
        if (n) return <p key={i} className="flex gap-2"><span className="font-semibold text-accent">{n[1]}.</span><span className="flex-1">{inline(n[2], `n${i}`)}</span></p>;
        return <p key={i}>{inline(line, `p${i}`)}</p>;
      })}
    </div>
  );
}

const STARTERS = [
  { icon: Sun, topic: 'About me', qs: ['What stands out in my birth chart?', 'What does my lagna say about me?'] },
  { icon: Heart, topic: 'Love', qs: ['What should I understand about relationships?', 'What kind of partner suits me?'] },
  { icon: Briefcase, topic: 'Career', qs: ['What chart factors shape my career?', 'Is now a good time for a change?'] },
  { icon: Sparkles, topic: 'Right now', qs: ['How can I work with my current dasha?', 'What should I focus on this month?'] },
];

function Chat() {
  const { status } = useAstro();
  const { language } = useLanguage();
  const params = useSearchParams();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const sentInitial = useRef(false);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [messages, busy]);

  const send = useCallback(async (text: string) => {
    const q = text.trim();
    if (!q || busy) return;
    setInput('');
    setMessages((m) => [...m, { role: 'user', text: q }]);
    setBusy(true);
    try {
      const history = messages.filter((m) => !m.tone).slice(-12).map(({ role, text }) => ({ role, text }));
      const res = await api.post<{ response: string; context_factors?: string[] }>(
        '/ai/chat', { text: q, history, response_language: language }, { timeout: 80000 },
      );
      setMessages((m) => [...m, { role: 'assistant', text: res.data.response, factors: res.data.context_factors ?? [] }]);
    } catch (err: unknown) {
      const status402 = (err as { response?: { status?: number } })?.response?.status === 402;
      setMessages((m) => [...m, {
        role: 'assistant',
        tone: status402 ? 'upgrade' : 'error',
        text: status402 ? 'You’ve used this month’s free questions.' : isOffline(err) ? 'Can’t reach the AstroVerse server right now.' : errorMessage(err),
      }]);
    } finally {
      setBusy(false);
    }
  }, [busy, messages, language]);

  // Questions sent from elsewhere in the app (e.g. the Today page)
  useEffect(() => {
    const q = params.get('q');
    if (q && !sentInitial.current && status !== 'loading') { sentInitial.current = true; send(q); }
  }, [params, send, status]);

  const empty = messages.length === 0;

  return (
    <div className="card flex h-[calc(100vh-15rem)] min-h-[520px] flex-col overflow-hidden p-0">
      <div className="flex items-center justify-between gap-3 border-b border-line/[0.08] px-5 py-3">
        <div className="flex items-center gap-2.5">
          <LogoMark className="h-8 w-8" />
          <div>
            <p className="text-sm font-semibold">Astro AI</p>
            <p className="flex items-center gap-1.5 text-xs text-faint">
              <span className="h-1.5 w-1.5 rounded-full bg-sage" />
              Reading your saved chart · answers in {language === 'hi' ? 'Hindi' : 'English'}
            </p>
          </div>
        </div>
        {!empty && (
          <button onClick={() => setMessages([])} className="btn-ghost !px-3 !py-1.5 text-xs"><RotateCcw className="h-3.5 w-3.5" /> New chat</button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
        {empty ? (
          <div className="mx-auto max-w-2xl">
            <h2 className="text-center font-display text-2xl">What would you like to know?</h2>
            <p className="mt-1 text-center text-sm text-muted">Ask in everyday words. Here are some ideas to start with.</p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {STARTERS.map(({ icon: Icon, topic, qs }) => (
                <div key={topic} className="rounded-2xl border border-line/[0.08] bg-surface2/40 p-4">
                  <p className="mb-2 flex items-center gap-2 text-xs font-semibold text-faint"><Icon className="h-3.5 w-3.5 text-accent" />{topic}</p>
                  {qs.map((q) => (
                    <button key={q} onClick={() => send(q)}
                      className="block w-full rounded-lg px-2 py-1.5 text-left text-sm text-ink/90 transition hover:bg-line/[0.06] hover:text-ink">
                      {q}
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="mx-auto max-w-2xl space-y-5">
            {messages.map((m, i) => (
              <div key={i} className={clsx('flex gap-3', m.role === 'user' && 'justify-end')}>
                {m.role === 'assistant' && <LogoMark className="mt-1 h-7 w-7 shrink-0" />}
                <div className={clsx('max-w-[85%] rounded-2xl px-4 py-3 text-[15px] leading-relaxed',
                  m.role === 'user' ? 'rounded-br-md bg-accent text-accent-ink'
                    : m.tone ? 'rounded-tl-md border border-coral/30 bg-coral/[0.07]' : 'rounded-tl-md bg-surface2')}>
                  {m.role === 'assistant' && !m.tone ? <Reply text={m.text} /> : m.text}
                  {m.factors?.length ? (
                    <details className="mt-3 border-t border-line/[0.08] pt-2 text-xs text-faint">
                      <summary className="cursor-pointer hover:text-muted">Chart factors considered</summary>
                      <p className="mt-1.5 leading-relaxed">{m.factors.join(' · ')}</p>
                    </details>
                  ) : null}
                  {m.tone === 'upgrade' && <Link href="/pricing" className="mt-2 block text-sm font-semibold text-accent">See plans for unlimited questions →</Link>}
                </div>
              </div>
            ))}
            {busy && (
              <div className="flex gap-3">
                <LogoMark className="mt-1 h-7 w-7 shrink-0 animate-spin-slow" />
                <div className="flex items-center gap-1 rounded-2xl rounded-tl-md bg-surface2 px-4 py-3.5">
                  {[0, 1, 2].map((d) => <span key={d} className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted" style={{ animationDelay: `${d * 0.15}s` }} />)}
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>
        )}
      </div>

      <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="border-t border-line/[0.08] p-3 sm:p-4">
        <div className="mx-auto flex max-w-2xl gap-2">
          <input className="field" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about love, work, timing, yourself…" aria-label="Your question" />
          <button className="btn-primary !px-4" disabled={busy || !input.trim()} aria-label="Send"><Send className="h-4 w-4" /></button>
        </div>
        <p className="mx-auto mt-2 flex max-w-2xl items-center gap-1.5 text-[11px] text-faint">
          <ShieldCheck className="h-3.5 w-3.5" /> Your name and exact birth details aren’t sent to the AI. For reflection only — not medical, legal or financial advice.
        </p>
      </form>
    </div>
  );
}

export default function AskPage() {
  return (
    <>
      <PageHeader eyebrow="Ask Astro AI" title="Your personal astrologer"
        description="Astro AI has read your birth chart, your current dasha and today’s planets. Ask anything — you don’t need to know astrology. Switch the language in the menu to get answers in Hindi." />
      <Suspense fallback={null}><Chat /></Suspense>
    </>
  );
}
