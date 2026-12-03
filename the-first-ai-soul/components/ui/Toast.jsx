"use client";
import { AnimatePresence, motion } from "framer-motion";
import { CircleAlert, CircleCheck } from "lucide-react";

// toast = { id, text, tone: "warn" | "ok" } | null
export default function Toast({ toast }) {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-[max(env(safe-area-inset-top),14px)] z-[70] flex justify-center px-4">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            role="status"
            initial={{ opacity: 0, y: -24, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.95 }}
            transition={{ type: "spring", damping: 22, stiffness: 320 }}
            className="glass-strong flex items-center gap-2.5 rounded-2xl px-4 py-3 text-sm text-silver-light shadow-neon"
          >
            {toast.tone === "ok" ? (
              <CircleCheck size={18} className="shrink-0 text-neon" />
            ) : (
              <CircleAlert size={18} className="shrink-0 text-neon" />
            )}
            <span>{toast.text}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
