import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { buildMessage, parseFields, checkFresh, CHAIN_ID, verifySignature, balanceOf1155 } from "@/lib/siwe";
import { signSession, SESSION_COOKIE, cookieOptions } from "@/lib/session";
import { CONTRACT, tokenFor } from "@/lib/ownership";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const bad = (msg, status = 400) => NextResponse.json({ error: msg }, { status });

export async function POST(request) {
  try {
    const body = await request.json();
    const { message, signature, soul } = body || {};
    if (typeof message !== "string" || typeof signature !== "string" || typeof soul !== "string") return bad("Invalid request.");
    const tokenId = tokenFor(soul);
    if (tokenId === null) return bad("This Soul is not available yet.", 403);
    const f = parseFields(message);
    const domain = (request.headers.get("host") || "").toLowerCase();
    if (!f.address || !/^0x[0-9a-fA-F]{40}$/.test(f.address)) return bad("Invalid address.");
    if (f.chainId !== CHAIN_ID) return bad("Wrong network.");
    if (!checkFresh(f.issuedAt)) return bad("Request expired.");
    const expected = buildMessage({ domain, address: f.address, nonce: f.nonce, issuedAt: f.issuedAt });
    if (expected !== message) return bad("Message mismatch.");
    const { data: ok, error: nErr } = await getSupabaseAdmin().rpc("consume_nonce", { p_nonce: f.nonce });
    if (nErr || ok !== true) return bad("Invalid or used nonce.", 401);
    const valid = await verifySignature({ address: f.address, message, signature });
    if (!valid) return bad("Invalid signature.", 401);
    const bal = await balanceOf1155({ contract: CONTRACT, owner: f.address, id: tokenId });
    if (!(bal >= 1n)) return bad("This wallet does not own this Soul.", 403);
    const token = await signSession({ address: f.address, soul });
    const res = NextResponse.json({ ok: true, soul });
    res.cookies.set(SESSION_COOKIE, token, cookieOptions);
    return res;
  } catch (e) {
    console.error("verify error:", e?.message);
    return bad("Verification failed.", 500);
  }
}
