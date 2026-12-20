import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyPortalSecret } from "@/lib/portal";

export function proxy(request: NextRequest) {
  const segments = request.nextUrl.pathname.split("/").filter(Boolean);
  const candidate = segments[0] === "portal" ? (segments[1] ?? "") : "";

  if (segments.length !== 2 || !verifyPortalSecret(candidate)) {
    return NextResponse.rewrite(new URL("/__not_found_404__", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/portal/:path*"],
};
