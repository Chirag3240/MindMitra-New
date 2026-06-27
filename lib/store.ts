// lib/store.ts
// A tiny localStorage-backed data layer. No server, no real auth —
// everything lives in this browser. Good for a demo/hackathon build.

export type JournalEntry = {
  id: string;
  date: string; // ISO date
  text: string;
  mood: number; // 1-10
  energy: number; // 1-10
  sleepHours: number;
  tags: string[]; // AI-extracted stress triggers
  emotions: string[];
  summary: string;
};

export type CopingItem = {
  id: string;
  trigger: string;
  strategy: string;
  completed: boolean;
};

export type ChatMsg = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  ts: number;
  isCrisis?: boolean;
};

export type Profile = {
  name: string;
  examTarget: string;
  examDate: string; // ISO date
  onboarded: boolean;
};

const KEYS = {
  profile: 'mm_profile',
  journal: 'mm_journal',
  coping: 'mm_coping',
  chat: 'mm_chat',
};

function read<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(key, JSON.stringify(value));
}

export const store = {
  getProfile(): Profile | null {
    return read<Profile | null>(KEYS.profile, null);
  },
  setProfile(p: Profile) {
    write(KEYS.profile, p);
  },

  getJournal(): JournalEntry[] {
    return read<JournalEntry[]>(KEYS.journal, []);
  },
  addJournalEntry(entry: JournalEntry) {
    const all = store.getJournal();
    all.unshift(entry);
    write(KEYS.journal, all);
  },

  getCoping(): CopingItem[] {
    return read<CopingItem[]>(KEYS.coping, []);
  },
  setCoping(items: CopingItem[]) {
    write(KEYS.coping, items);
  },
  addCopingItems(items: CopingItem[]) {
    const all = store.getCoping();
    const existingTriggers = new Set(all.map((i) => i.trigger.toLowerCase()));
    const fresh = items.filter((i) => !existingTriggers.has(i.trigger.toLowerCase()));
    write(KEYS.coping, [...all, ...fresh]);
  },
  toggleCoping(id: string) {
    const all = store.getCoping().map((i) =>
      i.id === id ? { ...i, completed: !i.completed } : i
    );
    write(KEYS.coping, all);
  },

  getChat(): ChatMsg[] {
    return read<ChatMsg[]>(KEYS.chat, []);
  },
  addChatMsg(msg: ChatMsg) {
    const all = store.getChat();
    all.push(msg);
    write(KEYS.chat, all);
  },

  clearAll() {
    Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
  },
};

export function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export function daysUntil(dateStr: string): number {
  const target = new Date(dateStr);
  const now = new Date();
  target.setHours(0, 0, 0, 0);
  now.setHours(0, 0, 0, 0);
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

export function currentStreak(entries: JournalEntry[]): number {
  if (entries.length === 0) return 0;
  const dates = new Set(entries.map((e) => e.date.slice(0, 10)));
  let streak = 0;
  const cursor = new Date();
  for (;;) {
    const key = cursor.toISOString().slice(0, 10);
    if (dates.has(key)) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

// Crisis-language detection — deliberately simple, keyword based, runs
// client-side before any AI call so the safety panel never depends on
// model behavior.
const CRISIS_PATTERNS = [
  'kill myself', 'end my life', 'suicide', 'want to die', "don't want to live",
  'no reason to live', 'better off dead', 'hurt myself', 'self harm', 'self-harm',
  'cant go on', "can't go on", 'give up on everything', 'no point in anything',
];

export function detectCrisisLanguage(text: string): boolean {
  const lower = text.toLowerCase();
  return CRISIS_PATTERNS.some((p) => lower.includes(p));
}
