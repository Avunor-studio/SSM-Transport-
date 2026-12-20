import {
  decodeQuotationToken,
  generateQuotationPdfBytes,
} from "@/lib/quotePdf";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get("q") ?? "";

  const companyName =
    process.env.NEXT_PUBLIC_COMPANY_NAME?.trim() || "SSM Transport";
  const phone = process.env.NEXT_PUBLIC_PHONE?.trim() || "+919842313766";
  const whatsappNumber =
    process.env.NEXT_PUBLIC_WHATSAPP?.trim() || "9842313766";
  const stockAddress =
    process.env.NEXT_PUBLIC_STOCK_ADDRESS?.trim() || "Moolapalayam, Erode";
  const serviceAreas = "Erode, Tirupur & Namakkal";

  const payload = decodeQuotationToken(token, {
    companyName,
    phone,
    whatsappNumber,
    stockAddress,
    serviceAreas,
  });

  if (!payload) {
    return Response.json(
      { error: "Invalid or missing quotation payload" },
      { status: 400, headers: { "Cache-Control": "no-store" } }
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
