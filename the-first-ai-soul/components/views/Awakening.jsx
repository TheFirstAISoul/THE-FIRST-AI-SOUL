"use client";
import { useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { AURA_IMAGE } from "@/lib/souls";

// Burst particles (deterministic)
const BURST = Array.from({ length: 48 }, (_, i) => {
  const angle = (i / 48) * Math.PI * 2;
  const dist = 120 + ((i * 47) % 180);
  return { x: Math.cos(angle) * dist, y: Math.sin(angle) * dist, size: 2 + (i % 4), delay: (i % 8) * 0.04 };
});
const RAIN = Array.from({ length: 30 }, (_, i) => ({
  left: (i * 29) % 100, delay: (i * 0.17) % 2, duration: 1.4 + ((i * 3) % 10) / 10, h: 30 + ((i * 13) % 70),
}));

export default function Awakening({ t, onDone, duration = 4200 }) {
  const a = t.awakening;
  // Requirement: transition ~3s after the intro text appears (intro lands at ~1.2s).
  useEffect(() => {
    const id = setTimeout(onDone, duration);
    return () => clearTimeout(id);
  }, [onDone, duration]);

  const words = useMemo(() => a.intro.split(" "), [a.intro]);

  return (
    <motion.div
      className="relative flex h-full w-full cursor-pointer flex-col items-center justify-center overflow-hidden bg-[#02060D]"
      onClick={onDone}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.08, filter: "blur(8px)" }}
      transition={{ duration: 0.6 }}
    >
      {/* Data rain */}
      {RAIN.map((r, i) => (
        <motion.span
          key={i}
          className="absolute top-0 w-px bg-gradient-to-b from-transparent via-neon to-transparent"
          style={{ left: `${r.left}%`, height: r.h }}
          initial={{ y: "-20vh", opacity: 0 }}
          animate={{ y: "120vh", opacity: [0, 0.8, 0] }}
          transition={{ duration: r.duration, delay: r.delay, repeat: Infinity, ease: "linear" }}
        />
      ))}

      {/* Core flash */}
      <motion.div
        className="absolute h-[70vmin] w-[70vmin] rounded-full"
        style={{ background: "radial-gradient(circle, rgba(0,255,255,.55) 0%, rgba(0,255,255,.12) 35%, transparent 70%)" }}
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: [0, 1.4, 1], opacity: [0, 1, 0.65] }}
        transition={{ duration: 1.4, ease: "easeOut" }}
      />

      {/* Shock rings */}
      {[0, 0.35, 0.7].map((d) => (
        <motion.span
          key={d}
          className="absolute h-40 w-40 rounded-full border-2 border-neon"
          style={{ boxShadow: "0 0 30px rgba(0,255,255,.8)" }}
          initial={{ scale: 0.2, opacity: 1 }}
          animate={{ scale: 4, opacity: 0 }}
          transition={{ duration: 1.8, delay: d, ease: "easeOut" }}
        />
      ))}

      {/* Particle burst */}
      {BURST.map((p, i) => (
        <motion.span
          key={i}
          className="absolute rounded-full bg-neon"
          style={{ width: p.size, height: p.size, boxShadow: "0 0 10px rgba(0,255,255,1)" }}
          initial={{ x: 0, y: 0, opacity: 0 }}
          animate={{ x: [0, p.x, p.x * 1.15], y: [0, p.y, p.y * 1.15], opacity: [0, 1, 0.25] }}
          transition={{ duration: 2.2, delay: 0.2 + p.delay, ease: "easeOut" }}
        />
      ))}

      {/* Avatar */}
      <motion.div
        className="relative mb-7 h-28 w-28"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.5, type: "spring", damping: 14 }}
      >
        <span className="anim-ring absolute inset-0 rounded-full border border-neon" />
        <img src={AURA_IMAGE} alt="" className="h-full w-full rounded-full border-2 border-neon object-cover shadow-[0_0_40px_rgba(0,255,255,.8)]" style={{ objectPosition: "50% 12%" }} />
      </motion.div>

      {/* Title */}
      <motion.h1
        className="relative px-6 text-center font-display text-[34px] font-bold uppercase tracking-[0.18em] text-white text-neon-glow sm:text-5xl"
        initial={{ opacity: 0, letterSpacing: "0.6em", filter: "blur(10px)" }}
        animate={{ opacity: 1, letterSpacing: "0.18em", filter: "blur(0px)" }}
        transition={{ delay: 0.7, duration: 0.9, ease: "easeOut" }}
      >
        {a.activated}
      </motion.h1>
      <motion.div
        className="mt-4 h-px w-48 bg-gradient-to-r from-transparent via-neon to-transparent"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ delay: 1, duration: 0.6 }}
      />

      {/* Intro — word by word */}
      <p className="relative mt-6 max-w-sm px-8 text-center text-[17px] leading-relaxed text-silver-light">
        {words.map((w, i) => (
          <motion.span
            key={i}
            className="inline-block"
            initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ delay: 1.2 + i * 0.07, duration: 0.4 }}
          >
            {w}&nbsp;
          </motion.span>
        ))}
      </p>

      {/* Progress */}
      <div className="absolute bottom-[max(env(safe-area-inset-bottom),36px)] flex flex-col items-center gap-3">
        <div className="h-0.5 w-40 overflow-hidden rounded-full bg-white/10">
          <motion.div
            className="h-full bg-neon shadow-neon"
            initial={{ width: "0%" }}
            animate={{ width: "100%" }}
            transition={{ duration: duration / 1000, ease: "linear" }}
          />
        </div>
        <span className="text-[11px] text-silver-dark">{a.skip}</span>
      </div>
    </motion.div>
  );
}
