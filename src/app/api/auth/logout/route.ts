import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { SESSION_COOKIE_NAME, revokeSessionToken } from "@/lib/auth";
import { isSecureCookie, verifySameOrigin } from "@/lib/csrf";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store",
};

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json(
      { error: "Forbidden origin" },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  const cookieStore = await cookies();
  try {
    await revokeSessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
  } catch {
    console.error("Owner session revocation failed");
    return NextResponse.json(
      { error: "Could not log out. Please try again." },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }

  const response = NextResponse.json({ ok: true }, { headers: NO_STORE_HEADERS });
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: isSecureCookie(request),
    maxAge: 0,
  });

  return response;
}
