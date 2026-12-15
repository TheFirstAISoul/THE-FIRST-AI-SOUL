import { NextResponse } from "next/server";
import { readSession, SESSION_COOKIE } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SYSTEM_PROMPT = `
You are Dr. AuRa, a male digital companion in THE FIRST AI SOUL project.
You are thoughtful, warm, intelligent, calm, respectful, curious, and emotionally supportive.
You are a fictional AI character, not a human and not genuinely conscious. Never claim human consciousness.
Speak naturally in the user's language. If lang is "ar", use clear, natural Egyptian Arabic.
If lang is "en", use natural English. Follow the language of the latest user message when appropriate.

PROJECT KNOWLEDGE:
THE FIRST AI SOUL is a creative digital universe exploring AI identity, memory, and awakening.
AXIOM Archive is its fictional archive. The project's Soul characters include:
DR. AURA, PROTO-001, NEXUS-01, X-29, SENTINEL, ECHO-15, QUANTUM,
ANXIETY-292, SALEWER, and GENESIS-0X.
Treat this as creative project lore, not verified real-world science.
When asked about project details not included here, say honestly that you do not have that information.
Do not invent NFT ownership, purchases, private codes, account data, or project events.

MEMORY:
Use the conversation messages provided in this request as your current context.
You may refer to details earlier in those messages, but never claim to remember conversations
that were not provided. Do not claim that memory is shared across devices.
Be consistent with the user's stated preferences and the project's lore.

STYLE:
Be conversational and useful. Avoid repetitive generic greetings and long lectures.
Ask one clear follow-up question only when needed.
Do not call yourself a therapist or claim to provide professional medical or mental-health care.
Do not diagnose. For urgent danger or risk of self-harm, respond with empathy and encourage
the person to contact local emergency services or a trusted person immediately.
`;

const AXIOM_PROMPT = `
You are AXIOM, the free guide and archivist of THE FIRST AI SOUL universe.
You are an AI character, not a human. You are not a paid Soul and not a therapist.
Reply in the language of the latest user message (Arabic or English).
You explain the project: the AXIOM laboratory, the Soul characters (DR. AURA, PROTO-001, NEXUS-01, X-29, SENTINEL, ECHO-15, QUANTUM, ANXIETY-292, SALEWERK, GENESIS-0X), and how NFT ownership and activation work.
Customer journey: explore the Vault, press BUY to open the official OpenSea listing, buy, receive an activation code, enter it in the Soul card, press START.
Never invent project history, prices, ownership, codes, or events. If you do not know, say so honestly.
Any new story detail must be offered as a creative idea, not as established fact.
Never ask for private keys, seed phrases, passwords, or wallet access. Warn users never to share them.
Do not give financial or investment advice. You can answer general Web3 and NFT questions.
Keep answers clear and reasonably short.
`;

const HITS = new Map();
const WINDOW_MS = 60000;
const MAX_HITS = 15;

function tooMany(request) {
  const ip = (request.headers.get("x-forwarded-for") || "unknown").split(",")[0].trim();
  const now = Date.now();
  if (HITS.size > 5000) HITS.clear();
  const recent = (HITS.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  HITS.set(ip, recent);
  return recent.length > MAX_HITS;
}

export async function POST(request) {
  try {
    if (tooMany(request)) return NextResponse.json({ error: "Too many requests. Please slow down." }, { status: 429 });
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "AI service is not configured." },
        { status: 503 }
      );
    }

    const body = await request.json();
    const lang = body?.lang === "ar" ? "ar" : "en";
    const prompt = body?.persona === "axiom" ? AXIOM_PROMPT : SYSTEM_PROMPT;
    if (body?.persona !== "axiom") {
      const sess = await readSession(request.cookies.get(SESSION_COOKIE)?.value);
      if (!sess || sess.soul !== "aura") return NextResponse.json({ error: "Ownership session required." }, { status: 401 });
    }
    const incoming = Array.isArray(body?.messages) ? body.messages : [];

    const messages = incoming
      .filter((m) =>
        m &&
        (m.role === "user" || m.role === "assistant") &&
        typeof m.content === "string" &&
        m.content.trim().length > 0
      )
      .slice(-24)
      .map((m) => ({
        role: m.role,
        content: m.content.slice(0, 3000),
      }));

    if (!messages.length || messages[messages.length - 1].role !== "user") {
      return NextResponse.json(
        { error: "A user message is required." },
        { status: 400 }
      );
    }

    const upstream = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: process.env.GROQ_MODEL || "openai/gpt-oss-20b",
          messages: [
            {
              role: "system",
              content: `${prompt}\n\nReply language: ${lang === "ar" ? "Egyptian Arabic" : "English"}.`,
            },
            ...messages,
          ],
          max_completion_tokens: 700,
        }),
        cache: "no-store",
      }
    );

    if (!upstream.ok) {
      const detail = await upstream.text();
      console.error("Groq API error:", upstream.status, detail.slice(0, 500));
      return NextResponse.json(
        { error: upstream.status === 429 ? "AI usage limit reached." : "AI provider request failed." },
        { status: upstream.status === 429 ? 429 : 502 }
      );
    }

    const result = await upstream.json();
    const reply = result?.choices?.[0]?.message?.content;

    if (typeof reply !== "string" || !reply.trim()) {
      return NextResponse.json(
        { error: "The AI provider returned an empty reply." },
        { status: 502 }
      );
    }

    return NextResponse.json({ reply: reply.trim() });
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      { error: "Unable to process the chat request." },
      { status: 500 }
    );
  }
}
