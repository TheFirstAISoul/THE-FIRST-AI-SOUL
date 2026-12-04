// The 9 souls displayed in the Vault. Each soul is matched to its live OpenSea listing by NFT name.
// Only "aura" can currently be activated.
export const AURA_IMAGE = `${process.env.NEXT_PUBLIC_BASE_PATH || ""}/dr-aura.jpg`;

export const SOULS = [
  { id: "aura", name: "DR. AURA", serial: "#0001", available: true },
];
