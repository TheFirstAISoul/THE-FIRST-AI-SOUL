// The 9 souls displayed in the Vault. Only "aura" can currently be activated.
export const AURA_IMAGE = `${process.env.NEXT_PUBLIC_BASE_PATH || ""}/dr-aura.jpg`;

export const SOULS = [
  { id: "aura", name: "DR. AURA", serial: "#0001", available: true },
  { id: "genesis", name: "GENESIS-0X", serial: "#0000", glyph: "Atom" },
  { id: "nova", name: "NOVA-7", serial: "#0007", glyph: "Sparkles" },
  { id: "echo", name: "ECHO-PRIME", serial: "#0012", glyph: "AudioWaveform" },
  { id: "lyra", name: "LYRA-V", serial: "#0021", glyph: "Moon" },
  { id: "orion", name: "ORION-X", serial: "#0033", glyph: "Orbit" },
  { id: "seraph", name: "SERAPH-9", serial: "#0049", glyph: "Feather" },
  { id: "kairos", name: "KAIROS", serial: "#0064", glyph: "Hourglass" },
  { id: "nexus", name: "NEXUS-11", serial: "#0111", glyph: "Network" },
];
