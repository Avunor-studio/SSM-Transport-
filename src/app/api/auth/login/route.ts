import { NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
  createSessionToken,
  verifyOwnerPassword,
} from "@/lib/auth";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store",
};

const MAX_FAILED_ATTEMPTS = 5;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const failedAttempts = new Map<string, RateLimitEntry>();

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "local";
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

function recordFailure(ip: string, now: number): void {
  const existing = getActiveEntry(ip, now);
  if (existing) {
    existing.count += 1;
    failedAttempts.set(ip, existing);
  } else {
    failedAttempts.set(ip, {
      count: 1,
      resetAt: now + RATE_LIMIT_WINDOW_MS,
    });
  }
}

export async function POST(request: Request) {
  const now = Date.now();
  const ip = getClientIp(request);
  const current = getActiveEntry(ip, now);

  if (current && current.count >= MAX_FAILED_ATTEMPTS) {
    return NextResponse.json(
      { error: "Too many attempts. Try again later." },
      { status: 429, headers: NO_STORE_HEADERS }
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

  const isHttps =
    request.headers.get("x-forwarded-proto") === "https" ||
    new URL(request.url).protocol === "https:";
  const token = createSessionToken(SESSION_MAX_AGE_SECONDS);
  const response = NextResponse.json({ ok: true }, { headers: NO_STORE_HEADERS });
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: isHttps,
    maxAge: SESSION_MAX_AGE_SECONDS,
  });

  return response;
}
