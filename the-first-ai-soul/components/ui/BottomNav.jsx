"use client";
import { motion } from "framer-motion";
import { House, Fingerprint, Crown, Settings } from "lucide-react";

const ITEMS = [
  { id: "home", Icon: House },
  { id: "mySoul", Icon: Fingerprint },
  { id: "premium", Icon: Crown },
  { id: "settings", Icon: Settings },
];

export default function BottomNav({ t, active, onSelect }) {
  return (
    <motion.nav
      initial={{ y: 80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 80, opacity: 0 }}
      transition={{ type: "spring", damping: 26, stiffness: 260 }}
      className="relative z-30 border-t border-neon/15 bg-abyss-950/90 px-2 pb-[max(env(safe-area-inset-bottom),6px)] pt-1.5 backdrop-blur-xl"
    >
      <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-neon/60 to-transparent" />
      <ul className="grid grid-cols-4">
        {ITEMS.map(({ id, Icon }) => {
          const on = active === id;
          return (
            <li key={id}>
              <button
                type="button"
                onClick={() => onSelect(id)}
                aria-current={on ? "page" : undefined}
                className={`relative flex h-14 w-full flex-col items-center justify-center gap-1 text-[11px] transition-colors ${
                  on ? "text-neon" : "text-silver-dark hover:text-silver-light"
                }`}
              >
                {on && (
                  <motion.span
                    layoutId="nav-glow"
                    className="absolute top-0 h-[3px] w-8 rounded-b-full bg-neon shadow-neon"
                  />
                )}
                <Icon size={21} strokeWidth={on ? 2.2 : 1.7} className={on ? "drop-shadow-[0_0_6px_rgba(0,255,255,.8)]" : ""} />
                <span>{t.nav[id]}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </motion.nav>
  );
}
