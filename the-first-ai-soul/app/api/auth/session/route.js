import { NextResponse } from "next/server";
import { readSession, SESSION_COOKIE } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request) {
  const s = await readSession(request.cookies.get(SESSION_COOKIE)?.value);
  return NextResponse.json({ active: !!s, soul: s?.soul || null }, { headers: { "Cache-Control": "no-store" } });
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, "", { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 0 });
  return res;
}
