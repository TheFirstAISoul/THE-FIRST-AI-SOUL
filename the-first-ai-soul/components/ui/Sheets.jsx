"use client";
import { AnimatePresence, motion } from "framer-motion";
import { Crown, Settings, X, KeyRound, MessageCircleHeart, RotateCcw, ShieldCheck } from "lucide-react";
import LangToggle from "@/components/ui/LangToggle";

function SheetBase({ open, onClose, title, Icon, closeLabel, children }) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="sheet-backdrop"
            className="absolute inset-0 z-40 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <motion.div
            key="sheet-body"
            role="dialog"
            aria-modal="true"
            className="glass-strong absolute inset-x-0 bottom-0 z-50 rounded-t-[28px] px-6 pb-[max(env(safe-area-inset-bottom),28px)] pt-3"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
          >
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-silver/30" />
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl border border-neon/40 bg-neon/10 text-neon shadow-neon-sm">
                  <Icon size={20} />
                </span>
                <h2 className="font-display text-xl font-semibold tracking-wide text-silver-light">{title}</h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={closeLabel}
                className="grid h-10 w-10 place-items-center rounded-full text-silver hover:bg-white/5 hover:text-neon"
              >
                <X size={20} />
              </button>
            </div>
            {children}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export function PremiumSheet({ open, onClose, t, activated, onVault, onAura }) {
  const p = t.premium;
  return (
    <SheetBase open={open} onClose={onClose} title={p.title} Icon={Crown} closeLabel={t.settings.close}>
      <p className="mb-6 text-[15px] leading-relaxed text-silver">{activated ? p.active : p.body}</p>
      {activated ? (
        <button type="button" onClick={onAura} className="btn-neon cut-corners flex h-13 w-full items-center justify-center gap-2 py-3.5 font-display font-semibold uppercase tracking-wider">
          <MessageCircleHeart size={19} /> {p.openAura}
        </button>
      ) : (
        <button type="button" onClick={onVault} className="btn-neon cut-corners flex w-full items-center justify-center gap-2 py-3.5 font-display font-semibold uppercase tracking-wider">
          <KeyRound size={19} /> {p.goVault}
        </button>
      )}
    </SheetBase>
  );
}

export function SettingsSheet({ open, onClose, t, lang, setLang, onReset }) {
  const s = t.settings;
  return (
    <SheetBase open={open} onClose={onClose} title={s.title} Icon={Settings} closeLabel={s.close}>
      <div className="mb-3 flex items-center justify-between rounded-2xl border border-neon/15 bg-white/[0.03] px-4 py-3.5">
        <span className="text-[15px] text-silver-light">{s.language}</span>
        <LangToggle lang={lang} onChange={setLang} compact />
      </div>
      <button
        type="button"
        onClick={onReset}
        className="flex w-full items-center gap-3 rounded-2xl border border-neon/15 bg-white/[0.03] px-4 py-3.5 text-start text-[15px] text-silver-light transition hover:border-neon/40"
      >
        <RotateCcw size={18} className="text-neon" />
        {s.reset}
      </button>
      <p className="mt-5 flex items-center justify-center gap-1.5 font-mono text-[10px] tracking-widest text-silver-dark" dir="ltr">
        <ShieldCheck size={12} /> THE FIRST AI SOUL · v1.1.0
      </p>
    </SheetBase>
  );
}
