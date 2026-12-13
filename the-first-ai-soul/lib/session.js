import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "soul_session";
export const SESSION_TTL_SECONDS = 3600;

function key() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("SESSION_SECRET is missing or too short");
  return new TextEncoder().encode(s);
}

export async function signSession({ address, soul }) {
  return await new SignJWT({ soul })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(address).toLowerCase())
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(key());
}

export async function readSession(token) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key(), { algorithms: ["HS256"] });
    return { address: payload.sub, soul: payload.soul };
  } catch (e) {
    return null;
  }
}

export const cookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: "lax",
  path: "/",
  maxAge: SESSION_TTL_SECONDS,
};
