import crypto from "crypto";
import { io } from "next/cache";
import { cookies } from "next/headers";

export const SESSION_COOKIE_NAME = "avunor_owner_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24; // 24 hours

const MAX_REVOKED_TOKENS = 1000;
const revokedJtis = new Map<string, number>(); // jti -> expiry epoch seconds

interface SessionPayload {
  role: "owner";
  exp: number;
  jti: string;
  sv: string;
}

function getAuthSecret(): string | null {
  const secret = process.env.AUTH_SECRET?.trim();
  return secret ? secret : null;
}

function getSessionVersion(): string {
  return process.env.SESSION_VERSION?.trim() || "1";
}

function pruneRevokedTokens(nowSeconds: number): void {
  for (const [jti, exp] of revokedJtis) {
    if (exp <= nowSeconds) {
      revokedJtis.delete(jti);
    }
  }
  while (revokedJtis.size > MAX_REVOKED_TOKENS) {
    const oldestKey = revokedJtis.keys().next().value;
    if (!oldestKey) break;
    revokedJtis.delete(oldestKey);
  }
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

function parseVerifiedPayload(
  token: string | undefined
): SessionPayload | null {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) return null;

  const expectedSig = sign(encoded);
  if (!expectedSig) return null;
  const providedBuf = Buffer.from(providedSig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (providedBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(providedBuf, expectedBuf)) return null;

  try {
    const raw = Buffer.from(encoded, "base64url").toString("utf8");
    const payload = JSON.parse(raw) as Partial<SessionPayload>;
    const nowSeconds = Math.floor(Date.now() / 1000);
    if (payload.role !== "owner") return null;
    if (typeof payload.exp !== "number" || payload.exp <= nowSeconds) return null;
    if (typeof payload.jti !== "string" || !payload.jti) return null;
    if (typeof payload.sv !== "string" || payload.sv !== getSessionVersion()) {
      return null;
    }
    return {
      role: "owner",
      exp: payload.exp,
      jti: payload.jti,
      sv: payload.sv,
    };
  } catch {
    return null;
  }
}

export function createSessionToken(
  ttlSeconds: number = SESSION_MAX_AGE_SECONDS
): string {
  const payload: SessionPayload = {
    role: "owner",
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
    jti: crypto.randomBytes(16).toString("base64url"),
    sv: getSessionVersion(),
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

export function revokeSessionToken(token: string | undefined): void {
  const payload = parseVerifiedPayload(token);
  if (!payload) return;
  const nowSeconds = Math.floor(Date.now() / 1000);
  pruneRevokedTokens(nowSeconds);
  revokedJtis.set(payload.jti, payload.exp);
  if (revokedJtis.size > MAX_REVOKED_TOKENS) {
    pruneRevokedTokens(nowSeconds);
  }
}

export function verifySessionToken(token: string | undefined): boolean {
  const payload = parseVerifiedPayload(token);
  if (!payload) return false;
  const nowSeconds = Math.floor(Date.now() / 1000);
  pruneRevokedTokens(nowSeconds);
  if (revokedJtis.has(payload.jti)) return false;
  return true;
}

export async function isOwnerAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  await io();
  const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME);
  return verifySessionToken(sessionCookie?.value);
}
