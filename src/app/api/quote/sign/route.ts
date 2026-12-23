import { NextResponse } from "next/server";
import { isOwnerAuthenticated } from "@/lib/auth";
import { verifySameOrigin } from "@/lib/csrf";
import { decodeQuotationToken } from "@/lib/quotePdf";
import { readLimitedJson } from "@/lib/requestBody";
import { createQuoteShare } from "@/lib/sharedQuotes";

const BASE64URL_RE = /^[A-Za-z0-9_-]+$/;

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

  const authenticated = await isOwnerAuthenticated();
  if (!authenticated) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  let body: unknown;
  try {
    body = await readLimitedJson(request, 10 * 1024);
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body" },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const token =
    body && typeof body === "object" && "token" in body
      ? (body as { token: unknown }).token
      : undefined;

  if (typeof token !== "string" || !token || !BASE64URL_RE.test(token)) {
    return NextResponse.json(
      { error: "Invalid quotation token" },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const decoded = decodeQuotationToken(token, {
    companyName: process.env.NEXT_PUBLIC_COMPANY_NAME?.trim() || "SSM Transport",
    phone: process.env.NEXT_PUBLIC_PHONE?.trim() || "+919842313766",
    whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP?.trim() || "9842313766",
    stockAddress:
      process.env.NEXT_PUBLIC_STOCK_ADDRESS?.trim() || "Moolapalayam, Erode",
    serviceAreas: "Erode, Tirupur & Namakkal",
  });

  if (!decoded) {
    return NextResponse.json(
      { error: "Invalid quotation payload" },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const share = await createQuoteShare(decoded);
    return NextResponse.json(
      share,
      { status: 201, headers: NO_STORE_HEADERS }
    );
  } catch {
    console.error("Quotation share creation failed");
    return NextResponse.json(
      { error: "Quotation sharing is temporarily unavailable. Please try again." },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }
}
