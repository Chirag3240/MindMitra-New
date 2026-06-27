// app/journal/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import NavBar from '@/components/NavBar';
import PressureGauge from '@/components/PressureGauge';
import CrisisPanel from '@/components/CrisisPanel';
import {
  store,
  uid,
  detectCrisisLanguage,
  type JournalEntry,
  type CopingItem,
} from '@/lib/store';
import { Loader2, Moon } from 'lucide-react';

type AiResult = { tags: string[]; emotions: string[]; summary: string };

const STRATEGY_MAP: Record<string, string> = {
  default: 'Take a 5-minute walk before your next study block.',
};

function strategyFor(tag: string): string {
  const lower = tag.toLowerCase();
  if (lower.includes('sleep')) return 'Set a fixed lights-off time tonight, even 20 minutes earlier than usual.';
  if (lower.includes('compar')) return 'Write down one thing only you know you improved on this week.';
  if (lower.includes('forget') || lower.includes('memory'))
    return 'Try active recall: close the book and explain the topic out loud for 2 minutes.';
  if (lower.includes('time') || lower.includes('pace'))
    return 'Break your next session into two 25-minute blocks with a 5-minute break between.';
  if (lower.includes('panic') || lower.includes('anxiety') || lower.includes('fear'))
    return 'Try the 4-7-8 breath: inhale 4s, hold 7s, exhale 8s, three times.';
  return STRATEGY_MAP.default;
}

export default function JournalPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [name, setName] = useState('');
  const [text, setText] = useState('');
  const [mood, setMood] = useState(5);
  const [energy, setEnergy] = useState(5);
  const [sleepHours, setSleepHours] = useState(7);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AiResult | null>(null);
  const [crisis, setCrisis] = useState(false);
  const [noKeyWarning, setNoKeyWarning] = useState(false);

  useEffect(() => {
    const profile = store.getProfile();
    if (!profile?.onboarded) {
      router.replace('/onboarding');
      return;
    }
    setName(profile.name);
    setReady(true);
  }, [router]);

  // Live pressure reading from the two sliders, before any AI call —
  // gives instant visual feedback while typing.
  const livePressure = Math.round(((10 - mood) / 9) * 60 + ((10 - energy) / 9) * 40);

  async function handleSubmit() {
    if (text.trim().length < 3) return;

    if (detectCrisisLanguage(text)) {
      setCrisis(true);
    }

    setLoading(true);
    setResult(null);
    setNoKeyWarning(false);

    try {
      const res = await fetch('/api/analyze-journal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, mood, energy, sleepHours }),
      });
      const data = await res.json();
      if (data.error === 'NO_API_KEY') setNoKeyWarning(true);

      const aiResult: AiResult = { tags: data.tags || [], emotions: data.emotions || [], summary: data.summary || '' };
      setResult(aiResult);

      const entry: JournalEntry = {
        id: uid(),
        date: new Date().toISOString(),
        text,
        mood,
        energy,
        sleepHours,
        tags: aiResult.tags,
        emotions: aiResult.emotions,
        summary: aiResult.summary,
      };
      store.addJournalEntry(entry);

      if (aiResult.tags.length > 0) {
        const newItems: CopingItem[] = aiResult.tags.map((tag) => ({
          id: uid(),
          trigger: tag,
          strategy: strategyFor(tag),
          completed: false,
        }));
        store.addCopingItems(newItems);
      }

      setText('');
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  if (!ready) return null;

  return (
    <main className="min-h-screen">
      <NavBar />
      <div className="max-w-3xl mx-auto px-5 py-10">
        <h1 className="font-display text-3xl text-paper mb-1">
          Hey {name}, how&apos;s today sitting with you?
        </h1>
        <p className="text-paper/60 mb-8">A few honest sentences are enough.</p>

        {crisis && (
          <div className="mb-6">
            <CrisisPanel />
          </div>
        )}

        <div className="grid md:grid-cols-[1fr_180px] gap-8 items-start">
          <div className="bg-paper rounded-soft shadow-card p-6">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="What happened today? What's on your mind before/after studying?"
              rows={6}
              className="w-full resize-none border-none outline-none text-ink placeholder:text-muted/60 text-[15px] leading-relaxed focus-ring rounded-lg"
            />

            <div className="mt-5 space-y-4">
              <SliderRow label="Mood" value={mood} onChange={setMood} lowLabel="Low" highLabel="Great" />
              <SliderRow label="Energy" value={energy} onChange={setEnergy} lowLabel="Drained" highLabel="Energized" />
              <div className="flex items-center gap-3">
                <Moon size={16} className="text-muted" />
                <label className="text-sm text-ink/70 w-32">Sleep last night</label>
                <input
                  type="number"
                  min={0}
                  max={14}
                  step={0.5}
                  value={sleepHours}
                  onChange={(e) => setSleepHours(parseFloat(e.target.value) || 0)}
                  className="w-20 rounded-lg border border-black/10 px-2 py-1 text-sm focus-ring"
                />
                <span className="text-sm text-muted">hours</span>
              </div>
            </div>

            <button
              onClick={handleSubmit}
              disabled={loading || text.trim().length < 3}
              className="mt-6 w-full bg-sage text-ink font-semibold py-3 rounded-full hover:bg-sagelight transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus-ring flex items-center justify-center gap-2"
            >
              {loading && <Loader2 size={16} className="animate-spin" />}
              {loading ? 'Reading what you wrote…' : 'Save today\u2019s check-in'}
            </button>
          </div>

          <div className="flex flex-col items-center bg-paper/5 rounded-soft p-4">
            <PressureGauge value={livePressure} label="Right now" size={160} />
          </div>
        </div>

        {noKeyWarning && (
          <p className="text-amber text-sm mt-4">
            Heads up: no Gemini API key is set yet, so AI analysis is using a fallback. Add{' '}
            <code className="bg-white/10 px-1 rounded">GEMINI_API_KEY</code> in your environment to turn it on.
          </p>
        )}

        {result && (
          <div className="mt-6 bg-paper rounded-soft shadow-card p-6 rise-in">
            <p className="font-display italic text-lg text-ink mb-3">&ldquo;{result.summary}&rdquo;</p>
            <div className="flex flex-wrap gap-2 mb-2">
              {result.tags.map((t) => (
                <span key={t} className="text-xs font-medium bg-terracotta/10 text-terracotta px-3 py-1 rounded-full">
                  {t}
                </span>
              ))}
              {result.emotions.map((e) => (
                <span key={e} className="text-xs font-medium bg-sage/10 text-sage px-3 py-1 rounded-full">
                  {e}
                </span>
              ))}
            </div>
            <p className="text-sm text-muted mt-3">
              Added {result.tags.length} coping suggestion{result.tags.length === 1 ? '' : 's'} to your{' '}
              <a href="/dashboard" className="underline">dashboard</a>.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}

function SliderRow({
  label,
  value,
  onChange,
  lowLabel,
  highLabel,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  lowLabel: string;
  highLabel: string;
}) {
  return (
    <div>
      <div className="flex justify-between text-sm text-ink/70 mb-1">
        <span className="font-medium">{label}</span>
        <span className="font-mono text-xs text-muted">{value}/10</span>
      </div>
      <input
        type="range"
        min={1}
        max={10}
        value={value}
        onChange={(e) => onChange(parseInt(e.target.value))}
        className="w-full accent-sage"
      />
      <div className="flex justify-between text-[11px] text-muted/70 mt-0.5">
        <span>{lowLabel}</span>
        <span>{highLabel}</span>
      </div>
    </div>
  );
}
