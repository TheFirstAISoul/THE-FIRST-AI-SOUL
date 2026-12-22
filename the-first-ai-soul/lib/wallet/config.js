import { getDefaultConfig } from "@rainbow-me/rainbowkit";
import { polygon } from "viem/chains";

const projectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID;

if (!projectId) {
  console.warn("WalletConnect Project ID is missing");
}

export const walletConfig = getDefaultConfig({
  appName: "THE FIRST AI SOUL",
  projectId: projectId || "missing",
  chains: [polygon],
  ssr: true,
});
