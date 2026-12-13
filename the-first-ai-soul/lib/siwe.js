import { createPublicClient, http } from "viem";
import { polygon } from "viem/chains";

export const CHAIN_ID = 137;
export const MAX_AGE_MS = 5 * 60 * 1000;

export function buildMessage({ domain, address, nonce, issuedAt }) {
  return [
    `${domain} wants you to sign in with your Ethereum account:`,
    address,
    "",
    "Sign in to activate your Soul. This request costs no gas.",
    "",
    `URI: https://${domain}`,
    "Version: 1",
    `Chain ID: ${CHAIN_ID}`,
    `Nonce: ${nonce}`,
    `Issued At: ${issuedAt}`,
  ].join("\n");
}

export function parseFields(message) {
  const get = (label) => (message.match(new RegExp("^" + label + ": (.+)$", "m")) || [])[1];
  return { nonce: get("Nonce"), issuedAt: get("Issued At"), chainId: Number(get("Chain ID")), address: message.split("\n")[1] };
}

export function checkFresh(issuedAt) {
  const t = Date.parse(issuedAt);
  if (!Number.isFinite(t)) return false;
  const age = Date.now() - t;
  return age >= -30000 && age <= MAX_AGE_MS;
}

function client() {
  const url = process.env.POLYGON_RPC_URL;
  if (!url) throw new Error("POLYGON_RPC_URL is missing");
  return createPublicClient({ chain: polygon, transport: http(url) });
}

export async function verifySignature({ address, message, signature }) {
  return await client().verifyMessage({ address, message, signature });
}

export async function balanceOf1155({ contract, owner, id }) {
  const abi = [{ name: "balanceOf", type: "function", stateMutability: "view", inputs: [{ name: "account", type: "address" }, { name: "id", type: "uint256" }], outputs: [{ type: "uint256" }] }];
  return await client().readContract({ address: contract, abi, functionName: "balanceOf", args: [owner, BigInt(id)] });
}
