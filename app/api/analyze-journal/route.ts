// app/api/analyze-journal/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { callGemini } from '@/lib/gemini';

const SYSTEM_PROMPT = `You are a careful assistant that reads a student's exam-prep journal entry and extracts structured signals. You are NOT a therapist and must not diagnose. Respond ONLY with valid JSON, no markdown fences, no preamble, in exactly this shape:
{"tags": ["short trigger phrase", "..."], "emotions": ["emotion word", "..."], "summary": "one warm, empathetic sentence reflecting back what the student is going through"}
Rules:
- "tags" must contain 2 to 4 short stress-trigger phrases grounded in what the student actually wrote (e.g. "fear of forgetting formulas", "comparing self to peers", "sleep deprivation"). Do not invent triggers not implied by the text.
- "emotions" should list 1-3 dominant emotion words.
- "summary" must be one sentence, warm and specific, never generic.
- Never include any other keys. Never include commentary outside the JSON object.`;

export async function POST(req: NextRequest) {
  try {
    const { text, mood, energy, sleepHours } = await req.json();

    if (!text || typeof text !== 'string' || text.trim().length < 3) {
      return NextResponse.json({ error: 'Journal text is required.' }, { status: 400 });
    }

    const userPrompt = `Journal entry: "${text}"\nMood (1-10): ${mood}\nEnergy (1-10): ${energy}\nSleep last night (hours): ${sleepHours}`;

    const raw = await callGemini(SYSTEM_PROMPT, userPrompt);
    const cleaned = raw.replace(/```json|```/g, '').trim();
    const parsed = JSON.parse(cleaned);

    return NextResponse.json({
      tags: Array.isArray(parsed.tags) ? parsed.tags.slice(0, 4) : [],
      emotions: Array.isArray(parsed.emotions) ? parsed.emotions.slice(0, 3) : [],
      summary: typeof parsed.summary === 'string' ? parsed.summary : '',
    });
  } catch (err: any) {
    if (err.message === 'NO_API_KEY') {
      return NextResponse.json(
        {
          error: 'NO_API_KEY',
          tags: ['exam pressure'],
          emotions: ['stressed'],
          summary:
            "I couldn't reach the AI (no API key configured yet), but I hear that today was hard — thank you for showing up to write it down anyway.",
        },
        { status: 200 }
      );
    }
    console.error(err);
    return NextResponse.json(
      {
        error: 'AI_ERROR',
        tags: [],
        emotions: [],
        summary: 'Thanks for journaling today — I had trouble analyzing this entry, but it has been saved.',
      },
      { status: 200 }
    );
  }
}
