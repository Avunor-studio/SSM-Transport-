import { NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
  createSessionToken,
  verifyOwnerPassword,
} from "@/lib/auth";
import { isSecureCookie, verifySameOrigin } from "@/lib/csrf";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store",
};

const MAX_IP_FAILED_ATTEMPTS = 5;
const MAX_GLOBAL_FAILED_ATTEMPTS = 15;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_TRACKED_IPS = 500;

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

// Note: in multi-instance/serverless deployments, also enforce rate limiting at the WAF/edge or Redis.
const failedAttempts = new Map<string, RateLimitEntry>();
let globalFailures: RateLimitEntry = { count: 0, resetAt: 0 };

function getClientIp(request: Request): string {
  const cfIp = request.headers.get("cf-connecting-ip")?.trim();
  if (cfIp) return cfIp;

  const vercelIp = request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim();
  if (vercelIp) return vercelIp;

  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  // Prefer the rightmost x-forwarded-for hop appended by the nearest proxy.
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const hops = forwarded
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);
    if (hops.length > 0) return hops[hops.length - 1];
  }

  return "local";
}

function pruneIpEntries(now: number): void {
  for (const [key, entry] of failedAttempts) {
    if (now >= entry.resetAt) {
      failedAttempts.delete(key);
    }
  }
  while (failedAttempts.size > MAX_TRACKED_IPS) {
    const oldestKey = failedAttempts.keys().next().value;
    if (!oldestKey) break;
    failedAttempts.delete(oldestKey);
  }
}

function getActiveEntry(ip: string, now: number): RateLimitEntry | undefined {
  const entry = failedAttempts.get(ip);
  if (!entry) return undefined;
  if (now >= entry.resetAt) {
    failedAttempts.delete(ip);
    return undefined;
  }
  return entry;
}

function getActiveGlobalEntry(now: number): RateLimitEntry | undefined {
  if (globalFailures.count === 0) return undefined;
  if (now >= globalFailures.resetAt) {
    globalFailures = { count: 0, resetAt: 0 };
    return undefined;
  }
  return globalFailures;
}

function recordFailure(ip: string, now: number): void {
  pruneIpEntries(now);

  const existing = getActiveEntry(ip, now);
  if (existing) {
    existing.count += 1;
    failedAttempts.delete(ip);
    failedAttempts.set(ip, existing);
  } else {
    failedAttempts.set(ip, {
      count: 1,
      resetAt: now + RATE_LIMIT_WINDOW_MS,
    });
    if (failedAttempts.size > MAX_TRACKED_IPS) {
      pruneIpEntries(now);
    }
  }

  const activeGlobal = getActiveGlobalEntry(now);
  if (activeGlobal) {
    activeGlobal.count += 1;
  } else {
    globalFailures = {
      count: 1,
      resetAt: now + RATE_LIMIT_WINDOW_MS,
    };
  }
}

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json(
      { error: "Forbidden origin" },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  const now = Date.now();
  const ip = getClientIp(request);
  const current = getActiveEntry(ip, now);
  const activeGlobal = getActiveGlobalEntry(now);

  const ipBlocked = Boolean(current && current.count >= MAX_IP_FAILED_ATTEMPTS);
  const globalBlocked = Boolean(
    activeGlobal && activeGlobal.count >= MAX_GLOBAL_FAILED_ATTEMPTS
  );

  if (ipBlocked || globalBlocked) {
    const resetAt = Math.max(
      ipBlocked ? (current?.resetAt ?? 0) : 0,
      globalBlocked ? (activeGlobal?.resetAt ?? 0) : 0
    );
    const retryAfter = Math.max(1, Math.ceil((resetAt - now) / 1000));
    return NextResponse.json(
      { error: "Too many attempts. Try again later." },
      {
        status: 429,
        headers: {
          ...NO_STORE_HEADERS,
          "Retry-After": String(retryAfter),
        },
      }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request" },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const password =
    body && typeof body === "object" && "password" in body
      ? (body as { password: unknown }).password
      : undefined;

  if (typeof password !== "string" || !password) {
    return NextResponse.json(
      { error: "Invalid credentials" },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  if (!verifyOwnerPassword(password)) {
    recordFailure(ip, now);
    return NextResponse.json(
      { error: "Invalid credentials" },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  failedAttempts.delete(ip);
  globalFailures = { count: 0, resetAt: 0 };

  const token = createSessionToken(SESSION_MAX_AGE_SECONDS);
  const response = NextResponse.json({ ok: true }, { headers: NO_STORE_HEADERS });
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: isSecureCookie(request),
    maxAge: SESSION_MAX_AGE_SECONDS,
  });

  return response;
}
