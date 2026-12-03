"use client";
import { Globe } from "lucide-react";

// EN | AR segmented toggle. Always rendered LTR so EN stays on the left in both languages.
export default function LangToggle({ lang, onChange, compact = false }) {
  return (
    <div
      dir="ltr"
      role="group"
      aria-label="Language"
      className="glass relative flex items-center gap-0.5 rounded-full p-[3px] font-mono text-[11px] shadow-neon-sm"
    >
      {!compact && <Globe size={13} className="mx-1.5 text-neon/70" aria-hidden="true" />}
      {["en", "ar"].map((l) => {
        const active = lang === l;
        return (
          <button
            key={l}
            type="button"
            onClick={() => onChange(l)}
            aria-pressed={active}
            className={`relative rounded-full px-2.5 py-1 tracking-widest transition-all duration-300 ${
              active
                ? "bg-neon text-abyss-950 shadow-[0_0_12px_rgba(0,255,255,.7)]"
                : "text-silver hover:text-neon"
            }`}
          >
            {l === "en" ? "EN" : "AR"}
          </button>
        );
      })}
    </div>
  );
}
