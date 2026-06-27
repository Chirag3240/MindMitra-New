// app/onboarding/page.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { store } from '@/lib/store';

const EXAMS = ['NEET', 'JEE', 'CUET', 'CAT', 'GATE', 'UPSC'];

export default function Onboarding() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [exam, setExam] = useState('NEET');
  const [examDate, setExamDate] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError('Tell us what to call you.');
      return;
    }
    if (!examDate) {
      setError('Pick your exam date so we can pace things right.');
      return;
    }
    store.setProfile({ name: name.trim(), examTarget: exam, examDate, onboarded: true });
    router.push('/journal');
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-5 py-16">
      <form
        onSubmit={handleSubmit}
        className="max-w-md w-full bg-paper rounded-soft shadow-card p-8 rise-in"
      >
        <h1 className="font-display text-2xl text-ink mb-1">Let&apos;s set up your space</h1>
        <p className="text-muted text-sm mb-6">Takes about 20 seconds. Nothing leaves your device.</p>

        <label className="block text-sm font-medium text-ink mb-1">What should we call you?</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Aanya"
          className="w-full rounded-xl border border-black/10 px-4 py-2.5 mb-4 focus-ring focus:border-sage"
        />

        <label className="block text-sm font-medium text-ink mb-1">Which exam are you preparing for?</label>
        <div className="grid grid-cols-3 gap-2 mb-4">
          {EXAMS.map((e) => (
            <button
              type="button"
              key={e}
              onClick={() => setExam(e)}
              className={`py-2 rounded-lg text-sm font-semibold border focus-ring transition-colors ${
                exam === e
                  ? 'bg-sage text-ink border-sage'
                  : 'border-black/10 text-ink/70 hover:border-sage'
              }`}
            >
              {e}
            </button>
          ))}
        </div>

        <label className="block text-sm font-medium text-ink mb-1">Exam date</label>
        <input
          type="date"
          value={examDate}
          onChange={(e) => setExamDate(e.target.value)}
          className="w-full rounded-xl border border-black/10 px-4 py-2.5 mb-5 focus-ring focus:border-sage"
        />

        {error && <p className="text-terracotta text-sm mb-4">{error}</p>}

        <button
          type="submit"
          className="w-full bg-ink text-paper font-semibold py-3 rounded-full hover:bg-ink/90 transition-colors focus-ring"
        >
          Begin
        </button>
      </form>
    </main>
  );
}
