"use client";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Hexagon, KeyRound, Lock, ChevronLeft, ChevronRight, MessageSquareText } from "lucide-react";
import ChatShell from "@/components/chat/ChatShell";
import LangToggle from "@/components/ui/LangToggle";
import { getAxiomReply } from "@/lib/responses";
import { FREE_DAILY_LIMIT, incrementChatCount, loadChatCount } from "@/lib/storage";

const AxiomAvatar = ({ size = 28 }) => (
  <span
    className="relative grid shrink-0 place-items-center rounded-full border border-neon/50 bg-abyss-800 text-neon shadow-neon-sm"
    style={{ width: size, height: size }}
  >
    <Hexagon size={size * 0.55} strokeWidth={1.8} />
  </span>
);

export default function GeneralChat({ t, lang, setLang, messages, setMessages, onUnlock, onBack, notify }) {
  const g = t.general;
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState(false);
  const [count, setCount] = useState(0);
  const timer = useRef(null);

  // On load: check chat_date vs today and reset if needed.
  useEffect(() => {
    setCount(loadChatCount());
    return () => clearTimeout(timer.current);
  }, []);

  const left = Math.max(FREE_DAILY_LIMIT - count, 0);
  const exhausted = left === 0;
  const lockedNow = exhausted && !typing;

  const send = (text) => {
    if (exhausted) return;
    const next = incrementChatCount();
    setCount(next);
    setMessages((m) => [...m, { id: Date.now() + "u", role: "user", text, ts: Date.now() }]);
    setTyping(true);
    timer.current = setTimeout(() => {
      setMessages((m) => [...m, { id: Date.now() + "a", role: "ai", text: getAxiomReply(text, lang), ts: Date.now() }]);
      setTyping(false);
    }, 1000);
  };

  const allMessages = [{ id: "greet", role: "ai", text: g.greeting, ts: messages[0]?.ts || Date.now() }, ...messages];
  const Back = lang === "ar" ? ChevronRight : ChevronLeft;
  const pct = (left / FREE_DAILY_LIMIT) * 100;
  const low = left <= 5;

  return (
    <div className="relative flex h-full w-full flex-col bg-abyss-950">
      {/* Header */}
      <header className="relative z-20 flex items-center gap-2.5 border-b border-neon/10 bg-abyss-900/90 px-3 pb-2.5 pt-[max(env(safe-area-inset-top),12px)] backdrop-blur-xl">
        <button type="button" onClick={onBack} aria-label={t.chat.back} className="grid h-10 w-8 place-items-center text-silver hover:text-neon">
          <Back size={22} />
        </button>
        <AxiomAvatar size={42} />
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-display text-[17px] font-semibold tracking-wide text-silver-light">{g.name}</h1>
          <p className="flex items-center gap-1.5 truncate text-[12px] text-neon/80">
            <span className="h-1.5 w-1.5 rounded-full bg-neon shadow-neon-sm" />
            {typing ? t.chat.typing : g.subtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={onUnlock}
          className="btn-ghost-neon flex h-9 items-center gap-1.5 rounded-full px-3 text-[12px] font-medium"
        >
          <KeyRound size={14} /> {g.toVault}
        </button>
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
        placeholder={g.placeholder}
        disabled={exhausted}
        notify={notify}
        avatar={<AxiomAvatar />}
        aboveInput={
          <div className="px-3 pt-2.5">
            {/* Suggestions (only before first message) */}
            {messages.length === 0 && !exhausted && (
              <div className="no-scrollbar -mx-3 mb-2.5 flex gap-2 overflow-x-auto px-3">
                {g.suggestions.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => send(s)}
                    className="btn-ghost-neon flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-[12.5px] transition"
                  >
                    <MessageSquareText size={13} /> {s}
                  </button>
                ))}
              </div>
            )}
            {/* Daily counter */}
            <div className="flex items-center gap-2.5">
              <span className={`shrink-0 text-[12px] font-medium ${low ? "text-neon text-neon-glow" : "text-silver"}`}>
                {g.left(left, FREE_DAILY_LIMIT)}
              </span>
              <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/5">
                <motion.div
                  className="h-full rounded-full bg-neon shadow-neon-sm"
                  initial={false}
                  animate={{ width: `${pct}%` }}
                  transition={{ type: "spring", damping: 20 }}
                />
              </div>
            </div>
          </div>
        }
        locked={
          lockedNow ? (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="px-4 pb-1 pt-3 text-center"
            >
              <div className="mb-1 flex items-center justify-center gap-2 font-display text-[15px] font-semibold text-silver-light">
                <Lock size={15} className="text-neon" /> {g.limitTitle}
              </div>
              <p className="mx-auto mb-3.5 max-w-sm text-[12.5px] leading-relaxed text-silver-dark">{g.limitBody}</p>
              {/* Disabled input stays visible to signal the lock */}
              <motion.button
                type="button"
                onClick={onUnlock}
                whileTap={{ scale: 0.97 }}
                animate={{ boxShadow: ["0 0 18px rgba(0,255,255,.5)", "0 0 36px rgba(0,255,255,.85)", "0 0 18px rgba(0,255,255,.5)"] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="btn-neon cut-corners flex w-full items-center justify-center gap-2 py-4 font-display text-[15px] font-bold uppercase tracking-wider"
              >
                <span className="relative z-10 flex items-center gap-2">
                  <KeyRound size={18} /> {g.unlock}
                </span>
              </motion.button>
            </motion.div>
          ) : null
        }
      />
    </div>
  );
}
