// components/CrisisPanel.tsx
'use client';

import { PhoneCall, Heart } from 'lucide-react';

const HELPLINES = [
  { name: 'Tele-MANAS', number: '14416', note: '24/7, govt. mental health helpline' },
  { name: 'iCall', number: '9152987821', note: 'Mon–Sat, free counselling' },
  { name: 'KIRAN', number: '1800-599-0019', note: '24/7, toll-free' },
];

export default function CrisisPanel() {
  return (
    <div className="rounded-soft border-2 border-terracotta/40 bg-terracotta/10 p-5 rise-in">
      <div className="flex items-center gap-2 mb-2">
        <Heart size={18} className="text-terracotta" />
        <h3 className="font-display text-lg text-paper">You don&apos;t have to go through this alone</h3>
      </div>
      <p className="text-sm text-paper/80 mb-4">
        What you&apos;re feeling matters, and real support is available right now. These are free,
        confidential helplines in India staffed by people trained for exactly this.
      </p>
      <div className="space-y-2">
        {HELPLINES.map((h) => (
          <a
            key={h.name}
            href={`tel:${h.number.replace(/[^0-9]/g, '')}`}
            className="flex items-center justify-between rounded-xl bg-paper/95 px-4 py-3 hover:bg-paper transition-colors focus-ring"
          >
            <div>
              <p className="font-semibold text-ink">{h.name}</p>
              <p className="text-xs text-muted">{h.note}</p>
            </div>
            <span className="flex items-center gap-1.5 font-mono text-sm font-semibold text-sage">
              <PhoneCall size={14} />
              {h.number}
            </span>
          </a>
        ))}
      </div>
    </div>
  );
}
