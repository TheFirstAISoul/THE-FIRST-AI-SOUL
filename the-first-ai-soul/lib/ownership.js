// token -> soul map. Dr. AuRa = token 29, confirmed on OpenSea (name + image).
export const CONTRACT = "0x505dc9ac90e95d3bd13880390d1efb57f5373d87";

export const SOUL_TOKENS = {
  aura: 29,
};

export function tokenFor(soul) {
  const id = SOUL_TOKENS[soul];
  return id === null || id === undefined ? null : id;
}
