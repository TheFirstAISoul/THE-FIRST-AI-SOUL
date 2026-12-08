"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Mic, SendHorizontal, CheckCheck } from "lucide-react";

const timeOf = (ts, lang) =>
  new Date(ts).toLocaleTimeString(lang === "ar" ? "ar-EG" : "en-US", { hour: "numeric", minute: "2-digit" });

function Typewriter({ text }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    setN(0);
    const id = setInterval(() => setN((c) => (c >= text.length ? c : c + 1)), 28);
    return () => clearInterval(id);
  }, [text]);
  return <>{text.slice(0, n)}</>;
}

function Bubble({ m, lang, avatar }) {
  const mine = m.role === "user";
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", damping: 24, stiffness: 300 }}
      className={`flex items-end gap-2 ${mine ? "justify-end" : "justify-start"}`}
    >
      {!mine && avatar}
      <div
        className={`relative max-w-[80%] whitespace-pre-line px-3.5 pb-1.5 pt-2.5 text-[14.5px] leading-relaxed ${
          mine
            ? "rounded-2xl rounded-ee-md border border-neon/40 bg-gradient-to-br from-neon/25 to-[#00B8C4]/15 text-white shadow-[0_0_14px_rgba(0,255,255,.18)]"
            : "glass rounded-2xl rounded-es-md text-silver-light"
        }`}
      >
        {m.id === "greet" ? <Typewriter text={m.text} /> : m.text}
        <span className={`mt-1 flex items-center justify-end gap-1 text-[10px] ${mine ? "text-neon/70" : "text-silver-dark"}`}>
          {timeOf(m.ts, lang)}
          {mine && <CheckCheck size={13} />}
        </span>
      </div>
    </motion.div>
  );
}

function Typing({ label, avatar }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 4 }}
      className="flex items-end gap-2"
      aria-label={label}
    >
      {avatar}
      <div className="glass flex items-center gap-1.5 rounded-2xl rounded-es-md px-4 py-3">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="h-2 w-2 rounded-full bg-neon shadow-neon-sm"
            animate={{ y: [0, -5, 0], opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
          />
        ))}
      </div>
    </motion.div>
  );
}

/**
 * Shared WhatsApp-style chat body used by AXIOM (free) and Dr. AuRa (premium).
 * Props:
 *  - messages, typing, onSend(text), avatar (small node), t, lang
 *  - draft / setDraft (controlled input so quick actions can auto-fill)
 *  - aboveInput: node (quick actions / counters)
 *  - locked: node — when provided replaces the composer entirely
 *  - disabled: bool
 *  - notify(text)
 */
export default function ChatShell({
  t, lang, messages, typing, onSend, avatar, draft, setDraft,
  placeholder, aboveInput, locked, disabled, notify, intro,
}) {
  const scrollRef = useRef(null);
  const inputRef = useRef(null);
  const recRef = useRef(null);
  const [listening, setListening] = useState(false);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, typing, locked]);

  const submit = (e) => {
    e?.preventDefault();
    const text = draft.trim();
    if (!text || disabled || typing) return;
    onSend(text);
    setDraft("");
  };

  const toggleMic = () => {
    if (disabled) return;
    const SR = typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);
    if (!SR) { notify?.(t.chat.micUnsupported); return; }
    if (listening) { recRef.current?.stop(); return; }
    const rec = new SR();
    rec.lang = lang === "ar" ? "ar-SA" : "en-US";
    rec.interimResults = false;
    rec.onresult = (ev) => setDraft((d) => (d ? d + " " : "") + ev.results[0][0].transcript);
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    recRef.current = rec;
    setListening(true);
    rec.start();
  };

  const canSend = draft.trim().length > 0 && !disabled && !typing;

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      {/* Messages */}
      <div ref={scrollRef} className="chat-pattern no-scrollbar min-h-0 flex-1 overflow-y-auto px-3.5 pb-4 pt-4">
        {intro}
        <div className="flex flex-col gap-3">
          {messages.map((m) => (
            <Bubble key={m.id} m={m} lang={lang} avatar={avatar} />
          ))}
          <AnimatePresence>{typing && <Typing key="typing" label={t.chat.typing} avatar={avatar} />}</AnimatePresence>
        </div>
      </div>

      {/* Composer */}
      <div className="relative border-t border-neon/10 bg-abyss-950/85 pb-[max(env(safe-area-inset-bottom),10px)] backdrop-blur-xl">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-neon/40 to-transparent" />
        {aboveInput}
        {locked ? (
          locked
        ) : (
          <form onSubmit={submit} className="flex items-center gap-2 px-3 pt-2">
            <div
              className={`flex h-12 flex-1 items-center gap-1 rounded-full border px-1.5 transition ${
                disabled
                  ? "border-white/5 bg-white/[0.02] opacity-50"
                  : "border-neon/25 bg-abyss-800/80 focus-within:border-neon/70 focus-within:shadow-[0_0_14px_rgba(0,255,255,.25)]"
              }`}
            >
              <input
                ref={inputRef}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                disabled={disabled}
                placeholder={listening ? t.chat.listening : placeholder}
                enterKeyHint="send"
                className="h-full min-w-0 flex-1 bg-transparent px-3 text-[15px] text-white placeholder:text-silver-dark focus:outline-none disabled:cursor-not-allowed"
              />
              <button
                type="button"
                onClick={toggleMic}
                disabled={disabled}
                aria-label={t.chat.mic}
                className={`relative grid h-9 w-9 shrink-0 place-items-center rounded-full transition ${
                  listening ? "bg-neon/20 text-neon" : "text-silver hover:text-neon"
                }`}
              >
                {listening && <span className="anim-ring absolute inset-0 rounded-full border border-neon" />}
                <Mic size={19} />
              </button>
            </div>
            <motion.button
              type="submit"
              whileTap={{ scale: 0.9 }}
              disabled={!canSend}
              aria-label={t.chat.send}
              className={`grid h-12 w-12 shrink-0 place-items-center rounded-full transition-all duration-300 ${
                canSend
                  ? "bg-neon text-abyss-950 shadow-[0_0_18px_rgba(0,255,255,.75),0_0_40px_rgba(0,255,255,.3)]"
                  : "border border-neon/25 bg-abyss-800 text-neon/40"
              }`}
            >
              <SendHorizontal size={20} className={lang === "ar" ? "-scale-x-100" : ""} />
            </motion.button>
          </form>
        )}
      </div>
    </div>
  );
}
