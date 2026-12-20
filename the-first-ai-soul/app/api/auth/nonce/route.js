import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await getSupabaseAdmin().from("auth_nonces").delete().lt("expires_at", new Date().toISOString());
    const nonce = randomBytes(16).toString("hex");
    const { error } = await getSupabaseAdmin().from("auth_nonces").insert({ nonce });
    if (error) throw error;
    return NextResponse.json({ nonce }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("nonce error:", e?.message);
    return NextResponse.json({ error: "Unable to create nonce." }, { status: 500 });
  }
}
