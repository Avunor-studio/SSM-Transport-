import crypto from "crypto";
import { io } from "next/cache";
import { cookies } from "next/headers";

export const SESSION_COOKIE_NAME = "avunor_owner_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

interface SessionPayload {
  role: "owner";
  exp: number;
}

function getAuthSecret(): string | null {
  const secret = process.env.AUTH_SECRET?.trim();
  return secret ? secret : null;
}

export function getOwnerPassword(): string | null {
  const password = process.env.OWNER_PASSWORD?.trim();
  return password ? password : null;
}

export function verifyOwnerPassword(candidate: string): boolean {
  const expected = getOwnerPassword();
  if (!expected) return false;
  const a = crypto.createHash("sha256").update(candidate, "utf8").digest();
  const b = crypto.createHash("sha256").update(expected, "utf8").digest();
  return crypto.timingSafeEqual(a, b);
}

function sign(data: string): string | null {
  const secret = getAuthSecret();
  if (!secret) return null;
  return crypto
    .createHmac("sha256", secret)
    .update(data, "utf8")
    .digest("base64url");
}

export function createSessionToken(
  ttlSeconds: number = SESSION_MAX_AGE_SECONDS
): string {
  const payload: SessionPayload = {
    role: "owner",
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const signature = sign(encoded);
  if (!signature) {
    throw new Error("AUTH_SECRET is not configured");
  }
  return `${encoded}.${signature}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token || typeof token !== "string") return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;

  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) return false;

  const expectedSig = sign(encoded);
  if (!expectedSig) return false;
  const providedBuf = Buffer.from(providedSig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (providedBuf.length !== expectedBuf.length) return false;
  if (!crypto.timingSafeEqual(providedBuf, expectedBuf)) return false;

  try {
    const raw = Buffer.from(encoded, "base64url").toString("utf8");
    const payload = JSON.parse(raw) as Partial<SessionPayload>;
    if (payload.role !== "owner") return false;
    if (typeof payload.exp !== "number") return false;
    if (payload.exp <= Math.floor(Date.now() / 1000)) return false;
    return true;
  } catch {
    return false;
  }
}

export async function isOwnerAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  await io();
  const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME);
  return verifySessionToken(sessionCookie?.value);
}
