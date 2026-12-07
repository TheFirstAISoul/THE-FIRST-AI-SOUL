import "./globals.css";
import "@rainbow-me/rainbowkit/styles.css";
import WalletProviders from "@/components/WalletProviders";

const chakra = { variable: "font-chakra" };
const plexAr = { variable: "font-plexar" };
const mono = { variable: "font-mono-src" };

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
      <body><WalletProviders>{children}</WalletProviders></body>
    </html>
  );
}
