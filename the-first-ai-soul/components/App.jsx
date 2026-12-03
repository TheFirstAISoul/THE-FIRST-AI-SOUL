"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { translations } from "@/lib/i18n";
import { loadLang, saveLang, loadActivated, saveActivated, loadAuraMessages, saveAuraMessages, resetDemoData } from "@/lib/storage";
import Splash from "@/components/views/Splash";
import GeneralChat from "@/components/views/GeneralChat";
import Vault from "@/components/views/Vault";
import Awakening from "@/components/views/Awakening";
import AuraChat from "@/components/views/AuraChat";
import BottomNav from "@/components/ui/BottomNav";
import Toast from "@/components/ui/Toast";
import { PremiumSheet, SettingsSheet } from "@/components/ui/Sheets";

/**
 * Simple state router.
 *   splash   → View 1  (Continue → general if not activated, aura if activated)
 *   general  → AXIOM free chat (20 msgs/day) → "Unlock" → vault
 *   vault    → View 2  (My Soul tab) — AURA-2026 → awakening
 *   awakening→ View 3  (auto → aura)
 *   aura     → View 4  Dr. AuRa, unlimited
 */
const pageMotion = {
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
  transition: { duration: 0.4, ease: [0.2, 0.7, 0.2, 1] },
};

export default function App() {
  const [ready, setReady] = useState(false);
  const [lang, setLangState] = useState("en");
  const [activated, setActivated] = useState(false);
  const [view, setView] = useState("splash");
  const [sheet, setSheet] = useState(null); // "premium" | "settings" | null
  const [toast, setToast] = useState(null);
  const [generalMsgs, setGeneralMsgs] = useState([]);
  const [auraMsgs, setAuraMsgs] = useState([]);
  const toastTimer = useRef(null);

  // Hydrate from localStorage
  useEffect(() => {
    setLangState(loadLang());
    setActivated(loadActivated());
    setAuraMsgs(loadAuraMessages());
    setReady(true);
  }, []);

  // Save Dr. Aura conversation locally after initial hydration.
  useEffect(() => {
    if (ready) saveAuraMessages(auraMsgs);
  }, [auraMsgs, ready]);

  // Reflect language on <html> for RTL + fonts
  useEffect(() => {
    const t = translations[lang];
    document.documentElement.lang = lang;
    document.documentElement.dir = t.dir;
  }, [lang]);

  // Register service worker (PWA)
  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register(`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/sw.js`).catch(() => {});
    }
  }, []);

  const setLang = useCallback((l) => { setLangState(l); saveLang(l); }, []);

  const notify = useCallback((text, tone = "warn") => {
    clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), text, tone });
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  const t = translations[lang];

  const go = (v) => { setSheet(null); setView(v); };
  const handleContinue = () => go(activated ? "aura" : "general");
  const handleActivate = () => { saveActivated(true); setActivated(true); go("awakening"); };
  const finishAwakening = useCallback(() => setView("aura"), []);

  const handleNav = (id) => {
    if (id === "home") go("splash");
    else if (id === "mySoul") go("vault");
    else setSheet(id);
  };

  const handleReset = () => {
    resetDemoData();
    setActivated(false);
    setGeneralMsgs([]);
    setAuraMsgs([]);
    setSheet(null);
    notify(t.settings.resetDone, "ok");
    setView("splash");
  };

  const showNav = view === "vault";
  const navActive = sheet || (view === "vault" ? "mySoul" : "home");

  return (
    <main
      dir={t.dir}
      lang={lang}
      className="relative mx-auto flex h-[100dvh] w-full max-w-[480px] flex-col overflow-hidden bg-abyss-950 font-body sm:border-x sm:border-neon/10 sm:shadow-[0_0_80px_rgba(0,255,255,.08)]"
    >
      <Toast toast={toast} />

      {ready && (
        <AnimatePresence mode="wait">
          {view === "splash" && (
            <motion.div key="splash" className="absolute inset-0" {...pageMotion}>
              <Splash t={t} lang={lang} setLang={setLang} activated={activated} onContinue={handleContinue} />
            </motion.div>
          )}

          {view === "general" && (
            <motion.div key="general" className="absolute inset-0" {...pageMotion}>
              <GeneralChat
                t={t}
                lang={lang}
                setLang={setLang}
                messages={generalMsgs}
                setMessages={setGeneralMsgs}
                onUnlock={() => go("vault")}
                onBack={() => go("splash")}
                notify={notify}
              />
            </motion.div>
          )}

          {view === "vault" && (
            <motion.div key="vault" className="absolute inset-0 flex flex-col" {...pageMotion}>
              <Vault
                t={t}
                lang={lang}
                setLang={setLang}
                activated={activated}
                onActivate={handleActivate}
                onOpenAura={() => go("aura")}
                notify={notify}
              />
              {showNav && <BottomNav t={t} active={navActive} onSelect={handleNav} />}
            </motion.div>
          )}

          {view === "awakening" && (
            <motion.div key="awakening" className="absolute inset-0 z-30">
              <Awakening t={t} onDone={finishAwakening} />
            </motion.div>
          )}

          {view === "aura" && (
            <motion.div key="aura" className="absolute inset-0" {...pageMotion}>
              <AuraChat
                t={t}
                lang={lang}
                setLang={setLang}
                messages={auraMsgs}
                setMessages={setAuraMsgs}
                onBack={() => go("vault")}
                onPremium={() => setSheet("premium")}
                notify={notify}
              />
            </motion.div>
          )}
        </AnimatePresence>
      )}

      <PremiumSheet
        open={sheet === "premium"}
        onClose={() => setSheet(null)}
        t={t}
        activated={activated}
        onVault={() => go("vault")}
        onAura={() => go("aura")}
      />
      <SettingsSheet
        open={sheet === "settings"}
        onClose={() => setSheet(null)}
        t={t}
        lang={lang}
        setLang={setLang}
        onReset={handleReset}
      />
    </main>
  );
}
