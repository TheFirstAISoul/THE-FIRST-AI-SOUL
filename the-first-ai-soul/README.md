# The First AI Soul — Dr. AuRa (PWA)

Bilingual (EN / AR + RTL) cyberpunk AI-companion web app with a **freemium** model.
Stack: Next.js 14 (App Router, static export) · React 18 · Tailwind CSS · Framer Motion · Lucide React.

## Run locally
```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static export → ./out
npm start          # serves ./out
```

## Deploy to GitHub Pages
Push to `main` — `.github/workflows/deploy.yml` builds and publishes automatically (Settings → Pages → Source: **GitHub Actions**).

## Other hosts
`npm run build` produces a fully static site in `out/` (a pre-built copy is included).
Drag `out/` onto Netlify / Cloudflare Pages, or import the repo into Vercel (zero config).

## Flow (state router in `components/App.jsx`)
| View | Component | Notes |
|---|---|---|
| `splash` | `views/Splash.jsx` | Language toggle, Continue → **General Chat** (or Dr. AuRa if already activated) + "Try our free assistant" hint |
| `general` | `views/GeneralChat.jsx` | **AXIOM Assistant** — Web3/NFT guide, **20 messages/day** |
| `vault` | `views/Vault.jsx` | 9 soul cards + bottom nav (Home · My Soul · Premium · Settings). Code: **`AURA-2026`** |
| `awakening` | `views/Awakening.jsx` | Particle burst, "SOUL ACTIVATED", intro, auto-advance |
| `aura` | `views/AuraChat.jsx` | Dr. AuRa therapist chat, unlimited, quick actions |

## Daily limit logic (`lib/storage.js`)
- `chat_date` (YYYY-MM-DD) and `chat_count` in localStorage.
- On load: if `chat_date !== today` → `chat_count = 0`, `chat_date = today`.
- Counter "Messages left today: X/20" above the input; at 0 the input is disabled and a glowing
  **"Unlock Dr. Aura by purchasing the NFT"** button routes to the Vault.

Other keys: `lang` (`en`/`ar`), `soul_activated` (`true`/`false`). Settings → "Reset" clears demo data.

## Plugging in a real AI
Replace `getAxiomReply()` / `getAuraReply()` in `lib/responses.js` with an API call that returns a string.
Translations live in `lib/i18n.js`.
