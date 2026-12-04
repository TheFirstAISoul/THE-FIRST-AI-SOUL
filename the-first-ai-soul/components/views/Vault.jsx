"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Lock, Play, Atom, Sparkles, AudioWaveform, Moon, Orbit, Feather, Hourglass, Network, ShieldCheck, Zap,
} from "lucide-react";
import LabBackdrop from "@/components/ui/LabBackdrop";
import LangToggle from "@/components/ui/LangToggle";
import { SOULS, AURA_IMAGE } from "@/lib/souls";
import { ACTIVATION_CODE } from "@/lib/storage";

const GLYPHS = { Atom, Sparkles, AudioWaveform, Moon, Orbit, Feather, Hourglass, Network };

function SoulCard({ soul, t, index, activated, onActivate, onOpenAura, notify }) {
  const v = t.vault;
  const [code, setCode] = useState("");
  const [shake, setShake] = useState(0);
  const isAura = soul.id === "aura";
  const awake = isAura && activated;
  const Glyph = GLYPHS[soul.glyph];

  const start = (e) => {
    e.preventDefault();
    if (awake) { onOpenAura(); return; }
    if (!isAura) { notify(v.notAvailable); return; }
    const c = code.trim().toUpperCase();
    if (!c) { notify(v.emptyCode); setShake((s) => s + 1); return; }
    if (c === ACTIVATION_CODE) onActivate();
    else { notify(v.invalidCode); setShake((s) => s + 1); }
  };

  return (
    <motion.form
      onSubmit={start}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0, x: shake === 0 ? 0 : shake % 2 ? [0, -8, 8, -5, 5, 0] : [0, 8, -8, 5, -5, 0] }}
      transition={{ delay: shake ? 0 : 0.05 * index, duration: shake ? 0.4 : 0.5 }}
      className={`group relative flex flex-col overflow-hidden rounded-2xl ${
        isAura
          ? "border border-neon/60 shadow-[0_0_22px_rgba(0,255,255,.28)]"
          : "border border-neon/15"
      } bg-abyss-900/80 backdrop-blur-md`}
    >
      {/* Art */}
      <div className="relative aspect-[4/5] overflow-hidden">
        {isAura ? (
          <>
            <img src={AURA_IMAGE} alt="" className="absolute inset-0 h-full w-full object-cover object-top transition duration-700 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-abyss-900 via-abyss-900/10 to-transparent" />
          </>
        ) : (
          <div className="absolute inset-0 grid place-items-center bg-[radial-gradient(circle_at_50%_40%,#16325A,#0A192F_70%)]">
            <div className="lab-grid absolute inset-0 opacity-40" />
            {/* Silhouette */}
            <div className="relative grid place-items-center">
              <span className="absolute h-20 w-20 rounded-full border border-neon/15" />
              <span className="absolute h-28 w-28 rounded-full border border-dashed border-neon/10" />
              {Glyph && <Glyph size={34} strokeWidth={1.2} className="text-silver-dark/60" />}
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-abyss-900 via-transparent to-transparent" />
          </div>
        )}
        {/* Serial + status */}
        <span className="absolute start-2 top-2 rounded-md bg-black/50 px-1.5 py-0.5 font-mono text-[9px] tracking-widest text-silver backdrop-blur" dir="ltr">
          {soul.serial}
        </span>
        <span
          className={`absolute end-2 top-2 flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[9.5px] font-medium backdrop-blur ${
            awake ? "bg-neon text-abyss-950" : isAura ? "bg-neon/20 text-neon" : "bg-black/50 text-silver-dark"
          }`}
        >
          {awake ? <Zap size={10} /> : isAura ? <ShieldCheck size={10} /> : <Lock size={10} />}
          {awake ? v.awake : isAura ? v.genesis : v.sealed}
        </span>
      </div>

      {/* Body */}
      <div className="relative -mt-7 flex flex-1 flex-col gap-2 p-2.5 pt-0">
        <div>
          <h3 className={`font-display text-[13px] font-bold tracking-wider ${isAura ? "text-neon text-neon-glow" : "text-silver-light"}`} dir="ltr" style={{ textAlign: "start" }}>
            {soul.name}
          </h3>
          {isAura && <p className="truncate text-[10px] text-silver">{v.therapist}</p>}
        </div>
        {!awake && (
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder={v.enterCode}
            aria-label={`${soul.name} — ${v.enterCode}`}
            autoCapitalize="characters"
            autoComplete="off"
            spellCheck={false}
            className="h-8 w-full rounded-lg border border-neon/20 bg-abyss-950/80 px-2 font-mono text-[11px] uppercase text-white placeholder:normal-case placeholder:text-silver-dark focus:border-neon/70 focus:outline-none focus:shadow-[0_0_10px_rgba(0,255,255,.3)]"
          />
        )}
        <motion.button
          type="submit"
          whileTap={{ scale: 0.95 }}
          className={`mt-auto flex h-8 items-center justify-center gap-1 rounded-lg text-[12px] font-semibold uppercase tracking-wider transition ${
            isAura ? "btn-neon" : "border border-neon/25 bg-neon/5 text-neon/70 hover:bg-neon/10"
          }`}
        >
          <span className="relative z-10 flex items-center gap-1">
            <Play size={12} className={t.dir === "rtl" ? "-scale-x-100" : ""} fill="currentColor" />
            {awake ? v.open : v.start}
          </span>
        </motion.button>
      </div>
    </motion.form>
  );
}


function MarketplaceCard({ item, lang }) {
  const isArabic = lang === "ar";
  const images = item.imageCandidates?.length ? item.imageCandidates : item.image ? [item.image] : [];
  const [imageIndex, setImageIndex] = useState(0);

  return (
    <article className="group overflow-hidden rounded-2xl border border-neon/20 bg-abyss-900/85 shadow-[0_0_14px_rgba(0,255,255,.06)]">
      <div className="relative aspect-[4/5] overflow-hidden bg-abyss-950">
        {imageIndex < images.length ? (
          <img
            src={images[imageIndex]}
            alt={item.name || "The First AI Soul NFT"}
            loading="lazy"
            onError={() => setImageIndex((current) => current + 1)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="grid h-full place-items-center text-3xl text-neon/40">✧</div>
        )}
        <span className="absolute start-2 top-2 rounded-md bg-black/65 px-2 py-1 font-mono text-[9px] text-neon" dir="ltr">#{item.tokenId || item.id}</span>
        <span className="absolute end-2 top-2 rounded-md bg-black/65 px-2 py-1 text-[9px] text-silver">Polygon</span>
      </div>
      <div className="flex min-h-[112px] flex-col gap-2 p-2.5">
        <h3 className="line-clamp-2 text-[12px] font-bold text-silver-light" dir="auto">{item.name || `NFT #${item.id}`}</h3>
        <p className="font-mono text-[11px] font-semibold text-neon" dir="ltr">{item.price || (isArabic ? "السعر غير متاح" : "Price unavailable")}</p>
        <a
          href={item.url || "https://opensea.io/collection/the-first-ai-soul"}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-auto flex h-8 items-center justify-center rounded-lg border border-neon/35 bg-neon/10 text-[11px] font-semibold text-neon"
        >
          {isArabic ? "اشترِ على OpenSea" : "Buy on OpenSea"}
        </a>
      </div>
    </article>
  );
}

export default function Vault({ t, lang, setLang, activated, onActivate, onOpenAura, notify }) {
  const v = t.vault;
  const [marketItems, setMarketItems] = useState([]);
  const [marketLoading, setMarketLoading] = useState(true);
  const [marketError, setMarketError] = useState(false);
  const isArabic = lang === "ar";

  useEffect(() => {
    let active = true;
    fetch("/api/marketplace", { cache: "no-store" })
      .then((response) => {
        if (!response.ok) throw new Error("Marketplace request failed");
        return response.json();
      })
      .then((data) => {
        if (!active) return;
        setMarketItems(Array.isArray(data.items) ? data.items : []);
      })
      .catch(() => {
        if (active) setMarketError(true);
      })
      .finally(() => {
        if (active) setMarketLoading(false);
      });
    return () => { active = false; };
  }, []);

  const visibleMarketItems = marketItems.filter(
    (item) => !/dr[\\s._-]*aura|د[\\s.،-]*[أإآا]ورا[ء]?/i.test(item.name || "")
  );

  return (
    <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
      <LabBackdrop variant="soft" />

      <header className="relative z-20 flex items-center justify-between px-4 pb-3 pt-[max(env(safe-area-inset-top),14px)]">
        <div className="flex items-center gap-2.5">
          <div className="relative grid h-10 w-10 place-items-center">
            <motion.span
              className="absolute inset-0 rounded-xl border border-neon/60"
              animate={{ rotate: 360 }}
              transition={{ duration: 14, repeat: Infinity, ease: "linear" }}
              style={{ boxShadow: "0 0 14px rgba(0,255,255,.5)" }}
            />
            <span className="absolute inset-1.5 rotate-45 rounded-md border border-neon/40 bg-neon/10" />
            <Atom size={18} className="relative text-neon drop-shadow-[0_0_6px_rgba(0,255,255,1)]" />
          </div>
          <div>
            <h1 className="font-display text-[17px] font-bold leading-tight tracking-wide text-chrome">{v.brand}</h1>
            <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-neon/80 tracking-ar-reset">{v.label}</p>
          </div>
        </div>
        <LangToggle lang={lang} onChange={setLang} compact />
      </header>

      <div className="no-scrollbar relative z-10 min-h-0 flex-1 overflow-y-auto px-3.5 pb-6">
        <p className="mb-3.5 px-0.5 text-[13px] text-silver">{v.intro}</p>
        <div className="grid grid-cols-3 gap-2.5">
          {SOULS.map((s, i) => (
            <SoulCard
              key={s.id}
              soul={s}
              index={i}
              t={t}
              activated={activated}
              onActivate={onActivate}
              onOpenAura={onOpenAura}
              notify={notify}
            />
          ))}
        </div>

        <section className="mt-7 border-t border-neon/15 pt-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="font-display text-sm font-bold tracking-wide text-neon">
              {isArabic ? "سوق OpenSea — أرواح متاحة للشراء" : "OPENSEA MARKETPLACE"}
            </h2>
            <span className="font-mono text-[10px] text-silver" dir="ltr">{visibleMarketItems.length}</span>
          </div>

          {marketLoading ? (
            <p className="rounded-xl border border-neon/15 bg-abyss-900/70 p-4 text-center text-xs text-silver">
              {isArabic ? "جارٍ تحميل السوق..." : "Loading marketplace..."}
            </p>
          ) : marketError ? (
            <p className="rounded-xl border border-amber-400/25 bg-abyss-900/70 p-4 text-center text-xs text-silver">
              {isArabic ? "تعذر تحميل السوق. حاول تحديث الصفحة." : "Marketplace unavailable. Please refresh."}
            </p>
          ) : visibleMarketItems.length === 0 ? (
            <p className="rounded-xl border border-neon/15 bg-abyss-900/70 p-4 text-center text-xs text-silver">
              {isArabic ? "لا توجد عناصر معروضة للبيع حاليًا." : "No NFTs listed for sale."}
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {visibleMarketItems.map((item) => (
                <MarketplaceCard key={item.id} item={item} lang={lang} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
