import { NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
  createSessionToken,
} from "@/lib/auth";
import { isSecureCookie, verifySameOrigin } from "@/lib/csrf";
import { checkLoginAttempt, getLoginClient, verifyOwnerPassword } from "@/lib/ownerLogin";
import { readLimitedJson } from "@/lib/requestBody";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json(
      { error: "Forbidden origin" },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  const client = getLoginClient(request);
  if (!client) {
    return NextResponse.json(
      { error: "Owner sign-in is currently unavailable." },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }

  let body: unknown;
  try {
    body = await readLimitedJson(request, 8192);
  } catch {
    return NextResponse.json(
      { error: "Invalid request" },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const password =
    body && typeof body === "object" && "password" in body ? body.password : undefined;

  if (typeof password !== "string" || !password) {
    return NextResponse.json(
      { error: "Invalid credentials" },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const validPassword = verifyOwnerPassword(password);
    const retryAfter = await checkLoginAttempt(client, validPassword);
    if (retryAfter > 0) {
      return NextResponse.json(
        { error: "Too many attempts. Try again later." },
        {
          status: 429,
          headers: { ...NO_STORE_HEADERS, "Retry-After": String(retryAfter) },
        }
      );
    }
    if (!validPassword) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401, headers: NO_STORE_HEADERS }
      );
    }

    const token = await createSessionToken();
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
  } catch {
    console.error("Owner sign-in failed");
    return NextResponse.json(
      { error: "Owner sign-in is temporarily unavailable. Please try again." },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }
}
