import {
  decodeQuotationToken,
  generateQuotationPdfBytes,
} from "@/lib/quotePdf";
import { verifySignedQuotationToken } from "@/lib/quoteSigning";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store",
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const signedToken = searchParams.get("q") ?? "";

  if (!signedToken) {
    return Response.json(
      { error: "Missing quotation token" },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const rawToken = verifySignedQuotationToken(signedToken);
  if (!rawToken) {
    return Response.json(
      { error: "Invalid or tampered quotation signature" },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  const companyName =
    process.env.NEXT_PUBLIC_COMPANY_NAME?.trim() || "SSM Transport";
  const phone = process.env.NEXT_PUBLIC_PHONE?.trim() || "+919842313766";
  const whatsappNumber =
    process.env.NEXT_PUBLIC_WHATSAPP?.trim() || "9842313766";
  const stockAddress =
    process.env.NEXT_PUBLIC_STOCK_ADDRESS?.trim() || "Moolapalayam, Erode";
  const serviceAreas = "Erode, Tirupur & Namakkal";

  const payload = decodeQuotationToken(rawToken, {
    companyName,
    phone,
    whatsappNumber,
    stockAddress,
    serviceAreas,
  });

  if (!payload) {
    return Response.json(
      { error: "Invalid quotation payload" },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const pdfBytes = generateQuotationPdfBytes(payload);
  const safeFileRef =
    payload.quoteRef.replace(/[^A-Za-z0-9_-]/g, "") || "SSM-Quotation";

  return new Response(pdfBytes.buffer as ArrayBuffer, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${safeFileRef}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
