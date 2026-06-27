// app/dashboard/page.tsx
'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  CartesianGrid,
} from 'recharts';
import NavBar from '@/components/NavBar';
import PressureGauge from '@/components/PressureGauge';
import {
  store,
  daysUntil,
  currentStreak,
  type JournalEntry,
  type CopingItem,
  type Profile,
} from '@/lib/store';
import { Flame, CheckCircle2, Circle } from 'lucide-react';

export default function Dashboard() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [coping, setCoping] = useState<CopingItem[]>([]);

  useEffect(() => {
    const p = store.getProfile();
    if (!p?.onboarded) {
      router.replace('/onboarding');
      return;
    }
    setProfile(p);
    setEntries(store.getJournal());
    setCoping(store.getCoping());
    setReady(true);
  }, [router]);

  const chartData = useMemo(() => {
    return [...entries]
      .slice(0, 30)
      .reverse()
      .map((e) => ({
        date: new Date(e.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
        mood: e.mood,
        energy: e.energy,
      }));
  }, [entries]);

  const tagFrequency = useMemo(() => {
    const counts: Record<string, number> = {};
    entries.forEach((e) => e.tags.forEach((t) => (counts[t] = (counts[t] || 0) + 1)));
    return Object.entries(counts)
      .map(([tag, count]) => ({ tag, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [entries]);

  const latestMood = entries[0]?.mood ?? null;
  const latestEnergy = entries[0]?.energy ?? null;
  const pressure =
    latestMood !== null && latestEnergy !== null
      ? Math.round(((10 - latestMood) / 9) * 60 + ((10 - latestEnergy) / 9) * 40)
      : 50;

  const streak = currentStreak(entries);
  const daysLeft = profile ? daysUntil(profile.examDate) : 0;

  function toggle(id: string) {
    store.toggleCoping(id);
    setCoping(store.getCoping());
  }

  if (!ready || !profile) return null;

  return (
    <main className="min-h-screen">
      <NavBar />
      <div className="max-w-5xl mx-auto px-5 py-10">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display text-3xl text-paper">Your dashboard</h1>
            <p className="text-paper/60">Patterns over time, not just today.</p>
          </div>
          <div className="bg-amber/15 border border-amber/30 rounded-full px-4 py-2 flex items-baseline gap-2">
            <span className="font-mono text-2xl text-amber font-bold">
              {daysLeft >= 0 ? daysLeft : 0}
            </span>
            <span className="text-sm text-paper/80">days to {profile.examTarget}</span>
          </div>
        </div>

        {entries.length === 0 ? (
          <div className="bg-paper rounded-soft shadow-card p-10 text-center">
            <p className="text-ink font-display text-xl mb-2">Nothing logged yet</p>
            <p className="text-muted mb-5">Your first journal entry will bring this dashboard to life.</p>
            <a href="/journal" className="inline-block bg-sage text-ink font-semibold px-6 py-2.5 rounded-full">
              Write today&apos;s entry
            </a>
          </div>
        ) : (
          <>
            <div className="grid md:grid-cols-3 gap-5 mb-8">
              <div className="bg-paper rounded-soft shadow-card p-5 flex flex-col items-center justify-center">
                <PressureGauge value={pressure} label="Today's reading" size={150} />
              </div>
              <div className="bg-paper rounded-soft shadow-card p-5 flex flex-col items-center justify-center text-center">
                <Flame className="text-amber mb-2" size={28} />
                <p className="font-mono text-3xl text-ink font-bold">{streak}</p>
                <p className="text-sm text-muted">day streak</p>
              </div>
              <div className="bg-paper rounded-soft shadow-card p-5 flex flex-col items-center justify-center text-center">
                <p className="font-mono text-3xl text-ink font-bold">{entries.length}</p>
                <p className="text-sm text-muted">entries logged</p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-5 mb-8">
              <div className="bg-paper rounded-soft shadow-card p-5">
                <h2 className="font-display text-lg text-ink mb-3">Mood &amp; energy trend</h2>
                <ResponsiveContainer width="100%" height={220}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#0F172A10" />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke="#6B7280" />
                    <YAxis domain={[0, 10]} tick={{ fontSize: 11 }} stroke="#6B7280" />
                    <Tooltip />
                    <Line type="monotone" dataKey="mood" stroke="#5B8C7E" strokeWidth={2.5} dot={false} name="Mood" />
                    <Line type="monotone" dataKey="energy" stroke="#E8A845" strokeWidth={2.5} dot={false} name="Energy" />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-paper rounded-soft shadow-card p-5">
                <h2 className="font-display text-lg text-ink mb-3">Recurring stress triggers</h2>
                {tagFrequency.length === 0 ? (
                  <p className="text-muted text-sm">No patterns yet — keep journaling.</p>
                ) : (
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={tagFrequency} layout="vertical" margin={{ left: 10 }}>
                      <XAxis type="number" tick={{ fontSize: 11 }} stroke="#6B7280" allowDecimals={false} />
                      <YAxis
                        type="category"
                        dataKey="tag"
                        width={140}
                        tick={{ fontSize: 11 }}
                        stroke="#6B7280"
                      />
                      <Tooltip />
                      <Bar dataKey="count" fill="#C75D4D" radius={[0, 6, 6, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            <div className="bg-paper rounded-soft shadow-card p-5">
              <h2 className="font-display text-lg text-ink mb-3">Coping strategies to try</h2>
              {coping.length === 0 ? (
                <p className="text-muted text-sm">Suggestions will appear here once you journal.</p>
              ) : (
                <ul className="space-y-2">
                  {coping.map((item) => (
                    <li key={item.id}>
                      <button
                        onClick={() => toggle(item.id)}
                        className="w-full flex items-start gap-3 text-left p-3 rounded-xl hover:bg-black/[0.03] transition-colors focus-ring"
                      >
                        {item.completed ? (
                          <CheckCircle2 size={20} className="text-sage shrink-0 mt-0.5" />
                        ) : (
                          <Circle size={20} className="text-muted shrink-0 mt-0.5" />
                        )}
                        <div>
                          <p className={`text-sm font-medium ${item.completed ? 'text-muted line-through' : 'text-ink'}`}>
                            {item.strategy}
                          </p>
                          <p className="text-xs text-muted">for: {item.trigger}</p>
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
