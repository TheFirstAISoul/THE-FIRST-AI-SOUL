"use client";
import { useState } from "react";
import { useAccount, useSignMessage } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";

function buildMessage({ domain, address, nonce, issuedAt }) {
  return [
    `${domain} wants you to sign in with your Ethereum account:`,
    address,
    "",
    "Sign in to activate your Soul. This request costs no gas.",
    "",
    `URI: https://${domain}`,
    "Version: 1",
    "Chain ID: 137",
    `Nonce: ${nonce}`,
    `Issued At: ${issuedAt}`,
  ].join("\n");
}

export default function WalletUnlock({ soul, lang, onVerified, onError }) {
  const { address, isConnected } = useAccount();
  const { signMessageAsync } = useSignMessage();
  const [busy, setBusy] = useState(false);
  const ar = lang === "ar";

  const run = async () => {
    setBusy(true);
    try {
      const n = await fetch("/api/auth/nonce", { cache: "no-store" }).then((r) => r.json());
      if (!n?.nonce) throw new Error("nonce");
      const message = buildMessage({ domain: window.location.host.toLowerCase(), address, nonce: n.nonce, issuedAt: new Date().toISOString() });
      const signature = await signMessageAsync({ message });
      const res = await fetch("/api/auth/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message, signature, soul }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "verify");
      onVerified();
    } catch (e) {
      onError(ar ? "تعذر التحقق من الملكية: " + (e?.message || "") : "Ownership check failed: " + (e?.message || ""));
    } finally {
      setBusy(false);
    }
  };

  const cls = "flex h-7 items-center justify-center rounded-lg border border-neon/30 text-[10px] font-semibold uppercase tracking-widest text-neon transition hover:bg-neon/10 disabled:opacity-50";
  return (
    <ConnectButton.Custom>
      {({ openConnectModal }) => (
        <button type="button" disabled={busy} className={cls} onClick={() => (isConnected ? run() : openConnectModal())}>
          {busy ? "..." : isConnected ? (ar ? "افتح بالمحفظة" : "Unlock with wallet") : (ar ? "اربط المحفظة" : "Connect wallet")}
        </button>
      )}
    </ConnectButton.Custom>
  );
}
