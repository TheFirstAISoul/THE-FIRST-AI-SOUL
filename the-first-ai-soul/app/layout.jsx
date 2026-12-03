import { Chakra_Petch, IBM_Plex_Sans_Arabic, Share_Tech_Mono } from "next/font/google";
import "./globals.css";

const chakra = Chakra_Petch({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-chakra", display: "swap" });
const plexAr = IBM_Plex_Sans_Arabic({ subsets: ["arabic", "latin"], weight: ["300", "400", "500", "600", "700"], variable: "--font-plexar", display: "swap" });
const mono = Share_Tech_Mono({ subsets: ["latin"], weight: ["400"], variable: "--font-mono-src", display: "swap" });

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";

export const metadata = {
  title: "The First AI Soul — Dr. AuRa",
  description: "Talk • Learn • Heal • Grow. Awaken Dr. AuRa, the first AI Soul Therapist.",
  applicationName: "The First AI Soul",
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "AI Soul" },
};

export const viewport = {
  themeColor: "#0A192F",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" dir="ltr" className={`${chakra.variable} ${plexAr.variable} ${mono.variable}`}>
      <head>
        {/* Explicit links so the paths always include the GitHub Pages sub-path */}
        <link rel="manifest" href={`${BASE}/manifest.json`} />
        <link rel="icon" href={`${BASE}/icons/icon-192.png`} />
        <link rel="apple-touch-icon" href={`${BASE}/icons/apple-touch-icon.png`} />
      </head>
      <body>{children}</body>
    </html>
  );
}
