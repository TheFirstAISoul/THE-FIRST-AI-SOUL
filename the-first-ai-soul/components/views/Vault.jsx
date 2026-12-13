"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { createPortal } from "react-dom";
import {
  Lock, Play, Atom, Sparkles, AudioWaveform, Moon, Orbit, Feather, Hourglass, Network, ShieldCheck, Zap, ShoppingCart,
} from "lucide-react";
import LabBackdrop from "@/components/ui/LabBackdrop";
import LangToggle from "@/components/ui/LangToggle";
import { SOULS, AURA_IMAGE } from "@/lib/souls";
import { ACTIVATION_CODE } from "@/lib/storage";
import { getArchive } from "@/lib/archive";
import WalletUnlock from "@/components/WalletUnlock";

const GLYPHS = { Atom, Sparkles, AudioWaveform, Moon, Orbit, Feather, Hourglass, Network };

function SoulCard({ soul, t, lang, index, activated, onActivate, onOpenAura, notify, listing, marketLoading }) {
  const v = t.vault;
  const [code, setCode] = useState("");
  const [shake, setShake] = useState(0);
  const isAura = soul.id === "aura";
  const awake = isAura && activated;
  const [openFile, setOpenFile] = useState(false);
  const rec = getArchive(isAura ? "aura" : (soul.name || "").split(":")[0].trim().toLowerCase().replace(/[^a-z0-9]+/g, "-"));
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
          <SoulArt listing={listing} Glyph={Glyph} />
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
          <h3 className={`whitespace-nowrap font-display font-bold ${isAura ? "text-[13px] tracking-wider" : "text-[12px] tracking-wide"} ${isAura ? "text-neon text-neon-glow" : "text-silver-light"}`} dir="ltr" style={{ textAlign: "start" }}>
            {soul.name}
          </h3>
          {isAura && <p className="truncate text-[10px] text-silver">{v.therapist}</p>}
          {!awake && listing?.price && (
            <p className="mt-0.5 truncate font-mono text-[10px] font-semibold text-neon" dir="ltr" style={{ textAlign: "start" }}>{listing.price}</p>
          )}
        </div>
        {(isAura || listing?.url) && (
          <a
            href={isAura ? "https://opensea.io/assets/polygon/0x505dc9ac90e95d3bd13880390d1efb57f5373d87/29" : listing.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={lang === "ar" ? `اشترِ ${soul.name} على OpenSea` : `Buy ${soul.name} on OpenSea`}
            className="flex h-8 items-center justify-center gap-1 rounded-lg border border-neon/35 bg-neon/10 text-[11px] font-semibold text-neon transition hover:bg-neon/20"
          >
            <ShoppingCart size={12} />
            <span>{lang === "ar" ? "اشترِ" : "Buy"}</span>
          </a>
        )}
        {(isAura ? !awake : true) && (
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
          className="btn-neon mt-auto flex h-8 items-center justify-center gap-1 rounded-lg text-[12px] font-semibold uppercase tracking-wider transition"
        >
          <span className="relative z-10 flex items-center gap-1">
            <Play size={12} className={t.dir === "rtl" ? "-scale-x-100" : ""} fill="currentColor" />
            {awake ? v.open : v.start}
          </span>
        </motion.button>
        {isAura && !awake && (
          <WalletUnlock soul="aura" lang={lang} onVerified={onActivate} onError={notify} />
        )}
        <button
          type="button"
          onClick={() => setOpenFile(true)}
          className="flex h-7 items-center justify-center rounded-lg border border-neon/20 text-[10px] font-semibold uppercase tracking-widest text-silver transition hover:border-neon/50 hover:text-neon"
        >
          {lang === "ar" ? "ملف الأرشيف" : "Archive File"}
        </button>
      </div>
      {openFile && typeof document !== "undefined" && createPortal(
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/80 p-4" onClick={() => setOpenFile(false)}>
          <div className="max-h-[85vh] w-full max-w-md overflow-y-auto rounded-xl border border-neon/40 bg-abyss-950 p-5 font-mono text-[13px] leading-7 text-silver-light" onClick={(e) => e.stopPropagation()} dir="ltr">
            <p className="text-[9px] tracking-widest text-neon">AXIOM ARCHIVE {rec ? `· ${rec.ref} · ${rec.classification}` : ""}</p>
            <p className="mt-1 inline-block rounded border border-yellow-400/50 px-1.5 text-[9px] text-yellow-300">PROPOSAL</p>
            <h4 className="mt-2 text-[12px] font-bold text-neon">{rec ? rec.title : soul.name}</h4>
            {rec ? rec.body.map((line, i) => <p key={i} className="mt-2">{line}</p>) : <p className="mt-2 text-silver">{lang === "ar" ? "الملف قيد الفتح." : "FILE PENDING DECLASSIFICATION."}</p>}
            <button type="button" onClick={() => setOpenFile(false)} className="mt-4 text-[10px] uppercase tracking-widest text-neon">{lang === "ar" ? "إغلاق" : "Close"}</button>
          </div>
        </div>
      , document.body)}
    </motion.form>
  );
}


// Card art: the NFT image/video when available, otherwise the original silhouette.
function isVideoUrl(u) {
  return /\.(mp4|webm)(\?|$)/i.test(u || "");
}

function SoulArt({ listing, Glyph }) {
  const raw = listing?.imageCandidates?.length ? listing.imageCandidates : listing?.image ? [listing.image] : [];
  const images = raw.filter((u, i) => u && raw.indexOf(u) === i);
  const [idx, setIdx] = useState(0);
  const src = images[idx];
  if (src) {
    const mediaClass = "absolute inset-0 h-full w-full object-cover object-top transition duration-700 group-hover:scale-105";
    return (
      <>
        {isVideoUrl(src) ? (
          <video key={src} src={src} autoPlay muted loop playsInline preload="metadata" onError={() => setIdx((n) => n + 1)} className={mediaClass} />
        ) : (
          <img key={src} src={src} alt="" referrerPolicy="no-referrer" decoding="async" onError={() => setIdx((n) => n + 1)} className={mediaClass} />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-abyss-900 via-abyss-900/10 to-transparent" />
      </>
    );
  }
  return (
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
  );
}

export default function Vault({ t, lang, setLang, activated, onActivate, onOpenAura, notify }) {
  const v = t.vault;
  const [marketItems, setMarketItems] = useState([]);
  const [marketLoading, setMarketLoading] = useState(true);
  const [marketError, setMarketError] = useState(false);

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
      .catch(() => { if (active) setMarketError(true); })
      .finally(() => {
        if (active) setMarketLoading(false);
      });
    return () => { active = false; };
  }, []);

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
          {[
            SOULS[0],
            ...marketItems
              .filter((item) => !/dr\.?\s*aura|د\.?\s*[أإآا]ورا[ء]?/i.test(item.name || ""))
              .map((item) => ({
              id: `nft-${item.id}`,
              name: item.name || `NFT #${item.tokenId}`,
              serial: `#${item.tokenId}`,
              glyph: "Atom",
              listing: item,
            })),
          ].map((s, i) => (
            <SoulCard
              key={s.id}
              soul={s}
              index={i}
              t={t}
              lang={lang}
              listing={s.listing || null}
              marketLoading={marketLoading}
              activated={activated}
              onActivate={onActivate}
              onOpenAura={onOpenAura}
              notify={notify}
            />
          ))}
        </div>
        {marketError && (
          <p className="mt-3 px-0.5 text-[12px] text-silver">
            {lang === "ar" ? "تعذّر تحميل السوق الآن. حاول لاحقًا." : "Could not load the marketplace right now. Please try again later."}
          </p>
        )}

      </div>
    </div>
  );
}
