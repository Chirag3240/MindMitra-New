# MindMitra

A daily mental-wellness check-in and AI companion for students preparing for board exams and competitive entrance tests (NEET, JEE, CUET, CAT, GATE, UPSC).

Built for the **PromptWars: Mental Wellness Tracker** challenge.

## What it does

- **Daily journal + mood log** — free-text journaling with mood/energy sliders and sleep tracking. Gemini analyzes each entry to extract stress-trigger tags, dominant emotions, and a one-line empathetic summary.
- **Trends dashboard** — mood/energy line chart, recurring stress-trigger frequency chart, a streak counter, and a "pressure gauge" reading of how today is going.
- **AI companion chat ("Mitra")** — a conversational companion aware of your exam countdown and recent mood/stress patterns, offering grounded coping strategies, guided breathing exercises, and specific (non-generic) motivation.
- **Coping strategy tracker** — auto-generated, checkable coping suggestions based on your actual journaled triggers.
- **Exam countdown** — set your exam and date once; the countdown shows everywhere and shapes the AI's tone (steady pacing far out, calm grounding close in).
- **Crisis safety panel** — if journal or chat text contains language suggesting self-harm or crisis, a hardcoded UI panel with India-specific helplines (Tele-MANAS, iCall, KIRAN) appears immediately — this never depends on the AI's behavior.

## How data is stored

There's no backend database or real account system. Everything (your profile, journal entries, coping checklist, chat history) is saved in your **browser's localStorage**. This makes the whole thing free to run and deploy, with the trade-off that your data lives on one device/browser only and clears if you clear site data.

## Tech stack

- Next.js 14 (App Router) + TypeScript
- Tailwind CSS
- Recharts for charts
- Google Gemini API (`gemini-2.0-flash`), called server-side from Next.js API routes so the key is never exposed to the browser

## Running locally

```bash
npm install
cp .env.example .env.local
# paste your Gemini API key into .env.local
npm run dev
```

Visit `http://localhost:3000`.

Get a free Gemini API key at **https://aistudio.google.com/app/apikey**.

If you don't add a key yet, the app still runs — the AI features fall back to a graceful canned response so you can demo the UI immediately.

## Deploying for free — GitHub + Vercel

1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit: MindMitra"
   git branch -M main
   git remote add origin https://github.com/<your-username>/mindmitra.git
   git push -u origin main
   ```

2. **Deploy on Vercel**
   - Go to https://vercel.com → **Add New Project** → import your `mindmitra` GitHub repo.
   - Framework preset: Vercel auto-detects **Next.js** — no config needed.
   - Before deploying, add an **Environment Variable**:
     - Key: `GEMINI_API_KEY`
     - Value: your Gemini API key
   - Click **Deploy**. You'll get a free `*.vercel.app` URL in about a minute.

3. **Updating later** — any `git push` to `main` automatically redeploys on Vercel.

## Project structure

```
app/
  page.tsx                  → landing page
  onboarding/page.tsx        → name, exam, exam date setup
  journal/page.tsx           → daily check-in + live pressure gauge
  dashboard/page.tsx         → trends, streak, coping checklist, countdown
  companion/page.tsx         → AI chat with crisis detection
  api/analyze-journal/route.ts → Gemini call: extract tags/emotions/summary
  api/chat/route.ts          → Gemini call: companion replies + crisis short-circuit
components/
  PressureGauge.tsx          → signature gauge visual
  NavBar.tsx
  CrisisPanel.tsx            → hardcoded helpline panel
lib/
  store.ts                   → localStorage data layer + crisis keyword detection
  gemini.ts                  → server-side Gemini API wrapper
```

## Notes on the safety design

Crisis-language detection runs as a simple keyword check **in the browser, before any AI call is made**. If detected, the chat/journal API short-circuits to a fixed, caring message and the UI renders the `CrisisPanel` component directly — this is intentional so the safety behavior never depends on what a language model decides to say in the moment.
