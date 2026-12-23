import { generateQuotationPdfBytes } from "@/lib/quotePdf";
import { isOpaqueId } from "@/lib/securityStore";
import { getSharedQuote } from "@/lib/sharedQuotes";

const PRIVATE_HEADERS = {
  "Cache-Control": "private, no-store",
  "Referrer-Policy": "no-referrer",
};

export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get("q");

  if (id?.includes(".")) {
    return Response.json(
      { error: "This quotation link was retired. Ask SSM Transport for a new link." },
      { status: 410, headers: PRIVATE_HEADERS }
    );
  }
  if (!isOpaqueId(id)) {
    return Response.json(
      { error: "This quotation link is invalid or has expired." },
      { status: 404, headers: PRIVATE_HEADERS }
    );
  }

  try {
    const payload = await getSharedQuote(id);
    if (!payload) {
      return Response.json(
        { error: "This quotation link is invalid or has expired." },
        { status: 404, headers: PRIVATE_HEADERS }
      );
    }

    const pdfBytes = generateQuotationPdfBytes(payload);
    const safeFileRef = payload.quoteRef.replace(/[^A-Za-z0-9_-]/g, "") || "SSM-Quotation";
    return new Response(pdfBytes.buffer as ArrayBuffer, {
      headers: {
        ...PRIVATE_HEADERS,
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="${safeFileRef}.pdf"`,
      },
    });
  } catch {
    console.error("Shared quotation could not be loaded");
    return Response.json(
      { error: "The quotation is temporarily unavailable. Please try again." },
      { status: 503, headers: PRIVATE_HEADERS }
    );
  }
}
