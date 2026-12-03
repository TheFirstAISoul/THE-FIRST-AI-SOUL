"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { Crown, Wind, HeartHandshake, ShieldPlus, Sparkle, ChevronLeft, ChevronRight, Infinity as InfinityIcon } from "lucide-react";
import ChatShell from "@/components/chat/ChatShell";
import LangToggle from "@/components/ui/LangToggle";
import { AURA_IMAGE } from "@/lib/souls";

const QUICK_ICONS = { calm: Wind, feel: HeartHandshake, anxiety: ShieldPlus, conf: Sparkle };

const AuraAvatar = ({ size = 28, ring = false }) => (
  <span className="relative shrink-0" style={{ width: size, height: size }}>
    {ring && <span className="anim-ring absolute inset-0 rounded-full border border-neon/70" />}
    <img
      src={AURA_IMAGE}
      alt=""
      className="h-full w-full rounded-full border border-neon/60 object-cover shadow-neon-sm"
      style={{ objectPosition: "50% 12%" }}
    />
  </span>
);

export default function AuraChat({ t, lang, setLang, messages, setMessages, onBack, onPremium, notify }) {
  const a = t.aura;
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState(false);
  const send = async (text) => {
    const userMessage = { id: Date.now() + "u", role: "user", text, ts: Date.now() };
    setMessages((m) => [...m, userMessage]);
    setTyping(true);

    try {
      const history = [...messages, userMessage].slice(-24).map((m) => ({
        role: m.role === "user" ? "user" : "assistant",
        content: String(m.text || "").slice(0, 3000),
      }));

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history, lang }),
      });

      const data = await response.json();
      if (!response.ok || !data.reply) {
        throw new Error(data.error || "AI request failed");
      }

      setMessages((m) => [...m, {
        id: Date.now() + "a",
        role: "ai",
        text: data.reply,
        ts: Date.now(),
      }]);
    } catch (error) {
      setMessages((m) => [...m, {
        id: Date.now() + "e",
        role: "ai",
        text: lang === "ar"
          ? "أواجه مشكلة في الاتصال الآن. حاول مرة أخرى بعد قليل."
          : "I'm having trouble connecting right now. Please try again shortly.",
        ts: Date.now(),
      }]);
    } finally {
      setTyping(false);
    }
  };

  const allMessages = [{ id: "greet", role: "ai", text: a.greeting, ts: messages[0]?.ts || Date.now() }, ...messages];
  const Back = lang === "ar" ? ChevronRight : ChevronLeft;

  return (
    <div className="relative flex h-full w-full flex-col bg-abyss-950">
      <header className="relative z-20 flex items-center gap-2.5 border-b border-neon/10 bg-abyss-900/90 px-3 pb-2.5 pt-[max(env(safe-area-inset-top),12px)] backdrop-blur-xl">
        <button type="button" onClick={onBack} aria-label={t.chat.back} className="grid h-10 w-8 place-items-center text-silver hover:text-neon">
          <Back size={22} />
        </button>
        <AuraAvatar size={44} ring />
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-display text-[17px] font-semibold tracking-wide text-silver-light">{a.name}</h1>
          <p className="flex items-center gap-1.5 truncate text-[12px] text-neon/85">
            <span className="h-1.5 w-1.5 rounded-full bg-neon shadow-neon-sm" />
            {typing ? t.chat.typing : a.subtitle}
          </p>
        </div>
        <motion.button
          type="button"
          onClick={onPremium}
          aria-label={t.nav.premium}
          whileTap={{ scale: 0.9 }}
          className="grid h-10 w-10 place-items-center rounded-full border border-neon/40 bg-neon/10 text-neon shadow-neon-sm"
        >
          <Crown size={18} className="drop-shadow-[0_0_6px_rgba(0,255,255,.9)]" />
        </motion.button>
        <LangToggle lang={lang} onChange={setLang} compact />
      </header>

      <ChatShell
        t={t}
        lang={lang}
        messages={allMessages}
        typing={typing}
        onSend={send}
        draft={draft}
        setDraft={setDraft}
        placeholder={a.placeholder}
        notify={notify}
        avatar={<AuraAvatar />}
        intro={
          <div className="mb-4 flex justify-center">
            <span className="glass flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[10.5px] tracking-wider text-neon/90">
              <InfinityIcon size={13} /> {a.status}
            </span>
          </div>
        }
        aboveInput={
          <div className="no-scrollbar flex gap-2 overflow-x-auto px-3 pt-2.5">
            {a.quick.map((q) => {
              const Icon = QUICK_ICONS[q.id];
              return (
                <motion.button
                  key={q.id}
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  onClick={() => setDraft(q.prompt)}
                  className="btn-ghost-neon flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-[12.5px] font-medium transition"
                >
                  <Icon size={14} /> {q.label}
                </motion.button>
              );
            })}
          </div>
        }
      />
    </div>
  );
}
