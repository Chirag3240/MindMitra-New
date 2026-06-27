// app/companion/page.tsx
'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import NavBar from '@/components/NavBar';
import CrisisPanel from '@/components/CrisisPanel';
import {
  store,
  uid,
  daysUntil,
  detectCrisisLanguage,
  type ChatMsg,
  type Profile,
} from '@/lib/store';
import { Send, Loader2, Wind, Sparkles } from 'lucide-react';

export default function Companion() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const p = store.getProfile();
    if (!p?.onboarded) {
      router.replace('/onboarding');
      return;
    }
    setProfile(p);
    const existing = store.getChat();
    if (existing.length === 0) {
      const greeting: ChatMsg = {
        id: uid(),
        role: 'assistant',
        content: `Hey ${p.name}, I'm Mitra. I'm here any time you need to talk through the day, want a coping idea, or just need a minute to breathe. What's on your mind?`,
        ts: Date.now(),
      };
      store.addChatMsg(greeting);
      setMessages([greeting]);
    } else {
      setMessages(existing);
    }
    setReady(true);
  }, [router]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function send(textOverride?: string) {
    const text = (textOverride ?? input).trim();
    if (!text || !profile) return;

    const isCrisis = detectCrisisLanguage(text);
    const userMsg: ChatMsg = { id: uid(), role: 'user', content: text, ts: Date.now(), isCrisis };
    store.addChatMsg(userMsg);
    setMessages((m) => [...m, userMsg]);
    setInput('');
    setSending(true);

    try {
      const journal = store.getJournal();
      const recentTags = Array.from(new Set(journal.slice(0, 3).flatMap((e) => e.tags))).slice(0, 5);
      const recentMoods = journal.slice(0, 5).map((e) => e.mood).reverse();

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          examTarget: profile.examTarget,
          daysLeft: daysUntil(profile.examDate),
          recentTags,
          recentMoods,
          isCrisis,
        }),
      });
      const data = await res.json();
      const replyMsg: ChatMsg = {
        id: uid(),
        role: 'assistant',
        content: data.reply,
        ts: Date.now(),
        isCrisis: data.isCrisis,
      };
      store.addChatMsg(replyMsg);
      setMessages((m) => [...m, replyMsg]);
    } catch (e) {
      console.error(e);
    } finally {
      setSending(false);
    }
  }

  if (!ready) return null;

  return (
    <main className="min-h-screen flex flex-col">
      <NavBar />
      <div className="max-w-2xl mx-auto px-5 py-8 flex-1 flex flex-col w-full">
        <h1 className="font-display text-2xl text-paper mb-1">Talk to Mitra</h1>
        <p className="text-paper/60 text-sm mb-5">Always here, never judging.</p>

        <div className="flex-1 flex flex-col gap-3 mb-4 overflow-y-auto max-h-[55vh] pr-1">
          {messages.map((m) => (
            <div key={m.id}>
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-[15px] leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-sage text-ink ml-auto rounded-br-md'
                    : 'bg-paper text-ink rounded-bl-md'
                }`}
              >
                {m.content}
              </div>
              {m.isCrisis && m.role === 'assistant' && (
                <div className="mt-3">
                  <CrisisPanel />
                </div>
              )}
            </div>
          ))}
          {sending && (
            <div className="bg-paper text-ink rounded-2xl rounded-bl-md px-4 py-2.5 w-fit flex items-center gap-2">
              <Loader2 size={14} className="animate-spin" />
              <span className="text-sm text-muted">Mitra is thinking…</span>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <div className="flex gap-2 mb-3">
          <QuickAction icon={Wind} label="Breathing exercise" onClick={() => send('Can you guide me through a quick breathing exercise?')} />
          <QuickAction icon={Sparkles} label="Motivate me" onClick={() => send('I need some motivation right now.')} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
          className="flex gap-2"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type how you're feeling…"
            className="flex-1 rounded-full bg-paper px-4 py-3 text-ink placeholder:text-muted focus-ring outline-none"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="bg-sage text-ink rounded-full px-4 disabled:opacity-50 focus-ring"
            aria-label="Send"
          >
            <Send size={18} />
          </button>
        </form>
      </div>
    </main>
  );
}

function QuickAction({
  icon: Icon,
  label,
  onClick,
}: {
  icon: typeof Wind;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-1.5 text-xs font-medium bg-white/5 text-paper/80 px-3 py-2 rounded-full hover:bg-white/10 transition-colors focus-ring"
    >
      <Icon size={14} />
      {label}
    </button>
  );
}
