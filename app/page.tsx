// app/page.tsx
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { store } from '@/lib/store';
import PressureGauge from '@/components/PressureGauge';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    const profile = store.getProfile();
    if (profile?.onboarded) {
      router.replace('/journal');
    }
  }, [router]);

  return (
    <main className="min-h-screen flex items-center justify-center px-5 py-16">
      <div className="max-w-xl w-full text-center">
        <div className="flex justify-center mb-6">
          <PressureGauge value={72} size={160} />
        </div>
        <p className="text-amber font-mono text-xs uppercase tracking-[0.2em] mb-3">
          For NEET · JEE · CUET · CAT · GATE · UPSC aspirants
        </p>
        <h1 className="font-display text-4xl sm:text-5xl text-paper leading-tight mb-4">
          The pressure is real.
          <br />
          <span className="italic text-sagelight">Let&apos;s read it together.</span>
        </h1>
        <p className="text-paper/70 mb-8 leading-relaxed">
          MindMitra is a daily check-in and AI companion that notices the stress patterns
          hiding inside your exam prep — before they catch up with you.
        </p>
        <Link
          href="/onboarding"
          className="inline-block bg-sage text-ink font-semibold px-8 py-3 rounded-full hover:bg-sagelight transition-colors focus-ring"
        >
          Start your check-in
        </Link>
        <p className="text-paper/40 text-xs mt-6">
          Your data stays on this device. No account, no servers, no sign-up.
        </p>
      </div>
    </main>
  );
}
