"use client";
import { motion } from "framer-motion";

// Deterministic particle field (no Math.random → no hydration mismatch).
const PARTICLES = Array.from({ length: 22 }, (_, i) => ({
  left: (i * 37) % 100,
  size: 1 + ((i * 7) % 3),
  delay: (i * 0.53) % 6,
  duration: 7 + ((i * 3) % 6),
  drift: ((i % 5) - 2) * 12,
}));

export default function LabBackdrop({ variant = "full" }) {
  const full = variant === "full";
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {/* Base atmosphere */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 70% at 50% 28%, #16325A 0%, #0A192F 45%, #050D1A 100%)",
        }}
      />
      {/* Wall grid */}
      <div
        className="lab-grid absolute inset-0"
        style={{
          opacity: full ? 0.55 : 0.3,
          maskImage: "radial-gradient(ellipse 80% 60% at 50% 30%, #000, transparent 75%)",
          WebkitMaskImage: "radial-gradient(ellipse 80% 60% at 50% 30%, #000, transparent 75%)",
        }}
      />

      {full && (
        <>
          {/* Light pillars */}
          <div className="absolute left-[6%] top-0 h-[70%] w-px bg-gradient-to-b from-transparent via-neon/40 to-transparent" />
          <div className="absolute right-[6%] top-0 h-[70%] w-px bg-gradient-to-b from-transparent via-neon/40 to-transparent" />
          <motion.div
            className="absolute left-1/2 top-[22%] h-[46vh] w-[46vh] -translate-x-1/2 rounded-full"
            style={{ background: "radial-gradient(circle, rgba(0,255,255,.18), transparent 65%)" }}
            animate={{ scale: [1, 1.12, 1], opacity: [0.7, 1, 0.7] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          />
          {/* Floor grid */}
          <div className="absolute inset-x-[-60%] bottom-[-8%] h-[42%] opacity-40">
            <div className="grid-floor h-full w-full" />
          </div>
        </>
      )}

      {/* Rising particles */}
      {PARTICLES.slice(0, full ? 22 : 10).map((p, i) => (
        <motion.span
          key={i}
          className="absolute bottom-[-10px] rounded-full bg-neon"
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size,
            boxShadow: "0 0 6px rgba(0,255,255,.9)",
          }}
          animate={{ y: ["0vh", "-105vh"], x: [0, p.drift], opacity: [0, 0.9, 0] }}
          transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: "linear" }}
        />
      ))}

      <div className="scanlines absolute inset-0" />
    </div>
  );
}
