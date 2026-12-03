"use client";
import { motion } from "framer-motion";
import { Brain, ChevronRight, ChevronLeft, Sparkles } from "lucide-react";
import LabBackdrop from "@/components/ui/LabBackdrop";
import LangToggle from "@/components/ui/LangToggle";
import { AURA_IMAGE } from "@/lib/souls";

const rise = (d) => ({
  initial: { opacity: 0, y: 18, filter: "blur(6px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)" },
  transition: { duration: 0.8, delay: d, ease: [0.2, 0.7, 0.2, 1] },
});

export default function Splash({ t, lang, setLang, activated, onContinue }) {
  const s = t.splash;
  const Arrow = lang === "ar" ? ChevronLeft : ChevronRight;

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden">
      <LabBackdrop variant="full" />

      {/* Top bar */}
      <div className="relative z-20 flex items-center justify-between px-5 pt-[max(env(safe-area-inset-top),18px)]">
        <motion.div {...rise(0.1)} className="flex items-center gap-2 font-mono text-[10px] tracking-[0.3em] text-neon/80" dir="ltr">
          <span className="relative flex h-2 w-2">
            <span className="anim-ring absolute inset-0 rounded-full bg-neon" />
            <span className="relative h-2 w-2 rounded-full bg-neon" />
          </span>
          SOUL·OS 1.1
        </motion.div>
        <motion.div {...rise(0.15)}>
          <LangToggle lang={lang} onChange={setLang} />
        </motion.div>
      </div>

      {/* Hero */}
      <div className="relative z-10 flex min-h-0 flex-1 flex-col items-center">
        <motion.p {...rise(0.3)} className="mt-4 font-mono text-[11px] uppercase tracking-[0.35em] text-neon text-neon-glow tracking-ar-reset">
          {s.kicker}
        </motion.p>

        <div className="relative mt-2 flex min-h-0 w-full flex-1 items-end justify-center">
          {/* Halo ring behind portrait */}
          <motion.div
            className="absolute left-1/2 top-[8%] aspect-square w-[78%] max-w-[380px] -translate-x-1/2 rounded-full border border-neon/25"
            style={{ boxShadow: "0 0 60px rgba(0,255,255,.18), inset 0 0 60px rgba(0,255,255,.12)" }}
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1, rotate: 360 }}
            transition={{ scale: { duration: 1.2 }, opacity: { duration: 1.2 }, rotate: { duration: 60, repeat: Infinity, ease: "linear" } }}
          >
            <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-neon shadow-neon" />
          </motion.div>

          {/* Portrait */}
          <motion.div
            className="relative h-full max-h-[560px] w-full max-w-[420px]"
            initial={{ opacity: 0, scale: 1.06 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.4, ease: "easeOut" }}
          >
            <img
              src={AURA_IMAGE}
              alt={s.name}
              draggable={false}
              className="absolute inset-0 h-full w-full select-none object-cover object-top"
              style={{
                maskImage: "linear-gradient(to bottom, #000 62%, transparent 98%), radial-gradient(ellipse 90% 100% at 50% 40%, #000 55%, transparent 80%)",
                WebkitMaskImage: "linear-gradient(to bottom, #000 62%, transparent 98%)",
                maskComposite: "intersect",
              }}
            />
            {/* Cyan tint to blend portrait into scene */}
            <div className="absolute inset-0 mix-blend-overlay" style={{ background: "linear-gradient(180deg, rgba(0,255,255,.08), rgba(10,25,47,.35))" }} />

            {/* Holographic brain over the extended hand */}
            <motion.div
              className="absolute bottom-[23%] right-[14%] grid place-items-center"
              initial={{ opacity: 0, scale: 0.4 }}
              animate={{ opacity: 1, scale: 1, y: [0, -10, 0] }}
              transition={{ opacity: { delay: 1, duration: 0.8 }, scale: { delay: 1, duration: 0.8 }, y: { duration: 3.2, repeat: Infinity, ease: "easeInOut" } }}
            >
              <span className="absolute h-24 w-24 rounded-full" style={{ background: "radial-gradient(circle, rgba(0,255,255,.55), rgba(0,255,255,0) 70%)" }} />
              <span className="anim-ring absolute h-16 w-16 rounded-full border border-neon/70" />
              <Brain size={44} strokeWidth={1.3} className="anim-flicker relative text-neon drop-shadow-[0_0_10px_rgba(0,255,255,1)]" />
              <span className="absolute top-[78%] h-10 w-px bg-gradient-to-b from-neon to-transparent" />
            </motion.div>

            {/* Scan beam */}
            <div className="pointer-events-none absolute inset-x-[12%] top-0 h-1/4 overflow-hidden">
              <div className="anim-scan h-6 w-full bg-gradient-to-b from-transparent via-neon/20 to-transparent" />
            </div>
          </motion.div>
        </div>

        {/* Titles */}
        <div className="relative -mt-24 flex flex-col items-center px-6 text-center">
          <motion.h1 {...rise(0.7)} className="font-display text-[46px] font-bold leading-none text-chrome drop-shadow-[0_2px_18px_rgba(0,255,255,.35)] sm:text-[54px]">
            {s.name}
          </motion.h1>
          <motion.div {...rise(0.85)} className="mt-3 flex items-center gap-3">
            <span className="h-px w-8 bg-gradient-to-r from-transparent to-neon" />
            <h2 className="font-display text-[13px] font-semibold uppercase tracking-[0.32em] text-neon text-neon-glow">
              {s.title}
            </h2>
            <span className="h-px w-8 bg-gradient-to-l from-transparent to-neon" />
          </motion.div>
          <motion.p {...rise(1)} className="mt-3 text-[15px] tracking-wide text-silver">
            {s.tagline}
          </motion.p>
        </div>
      </div>

      {/* CTA */}
      <motion.div {...rise(1.2)} className="relative z-20 flex flex-col items-center gap-3 px-6 pb-[max(env(safe-area-inset-bottom),28px)] pt-6">
        <motion.button
          type="button"
          onClick={onContinue}
          whileTap={{ scale: 0.96 }}
          whileHover={{ scale: 1.02 }}
          className="btn-neon cut-corners flex w-full max-w-sm items-center justify-center gap-2 py-4 font-display text-lg font-bold uppercase tracking-[0.2em]"
        >
          <span className="relative z-10 flex items-center gap-2">
            {s.continue}
            <Arrow size={20} strokeWidth={2.5} />
          </span>
        </motion.button>
        <p className="flex items-center gap-1.5 text-center text-[12.5px] text-silver/80">
          <Sparkles size={13} className="text-neon/80" />
          {activated ? s.awakeHint : s.tryFree}
        </p>
      </motion.div>
    </div>
  );
}
