// app/api/chat/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { callGemini } from '@/lib/gemini';

function buildSystemPrompt(opts: {
  examTarget: string;
  daysLeft: number;
  recentTags: string[];
  recentMoods: number[];
}) {
  const { examTarget, daysLeft, recentTags, recentMoods } = opts;
  const moodTrend =
    recentMoods.length > 0
      ? `Their recent mood scores (1-10, most recent last): ${recentMoods.join(', ')}.`
      : 'No recent mood data yet.';
  const tagLine =
    recentTags.length > 0
      ? `Recent stress triggers they've journaled about: ${recentTags.join(', ')}.`
      : 'No specific stress triggers logged yet.';

  return `You are Mitra, a warm, non-judgmental companion for a student preparing for ${examTarget}. You are NOT a therapist, doctor, or crisis counselor — never claim to be one and never diagnose.
Context: ${daysLeft} days remain until their exam. ${moodTrend} ${tagLine}
Behavior rules:
- Keep replies short (3-6 sentences), conversational, warm, specific — never generic platitudes like "stay positive."
- Reference their actual recent mood/stress context naturally when relevant, so it feels personalized.
- If they ask for a coping strategy, give ONE concrete, specific action tied to their stated trigger.
- If they ask for a mindfulness/breathing exercise, give a short numbered 2-3 minute step-by-step guided exercise.
- If they ask for motivation, make it specific to their exam goal and proximity, not generic.
- Adjust tone based on days remaining: further out (>30 days) = steady encouragement and pacing advice; close in (<7 days) = calm, grounding, confidence-building, light on new information.
- Never use clinical or diagnostic language.`;
}

const CRISIS_RESPONSE =
  "I'm really glad you told me this, and I want you to know your feelings matter and you don't have to carry this alone. I'm an AI companion, not a crisis professional, so please reach out to one of the real people below — they're trained for exactly this and are available right now.";

export async function POST(req: NextRequest) {
  try {
    const { message, examTarget, daysLeft, recentTags, recentMoods, isCrisis } = await req.json();

    if (!message || typeof message !== 'string') {
      return NextResponse.json({ error: 'Message is required.' }, { status: 400 });
    }

    // Safety short-circuit: if the client already flagged crisis language,
    // never let this go through normal model chit-chat. Respond with a
    // fixed, caring message — the UI is responsible for rendering the
    // crisis-resources panel alongside this.
    if (isCrisis) {
      return NextResponse.json({ reply: CRISIS_RESPONSE, isCrisis: true });
    }

    const systemPrompt = buildSystemPrompt({
      examTarget: examTarget || 'their upcoming exam',
      daysLeft: typeof daysLeft === 'number' ? daysLeft : 0,
      recentTags: Array.isArray(recentTags) ? recentTags : [],
      recentMoods: Array.isArray(recentMoods) ? recentMoods : [],
    });

    const reply = await callGemini(systemPrompt, message);
    return NextResponse.json({ reply, isCrisis: false });
  } catch (err: any) {
    if (err.message === 'NO_API_KEY') {
      return NextResponse.json({
        reply:
          "I'd love to respond properly, but no Gemini API key is configured yet. Add GEMINI_API_KEY to your environment variables to bring me online — in the meantime, take a slow breath. You're doing better than you think.",
        isCrisis: false,
      });
    }
    console.error(err);
    return NextResponse.json({
      reply: "Sorry, I had trouble responding just now — could you try sending that again?",
      isCrisis: false,
    });
  }
}
