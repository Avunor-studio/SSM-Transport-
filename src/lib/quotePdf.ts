export interface QuotationLineItem {
  materialName: string;
  variantName?: string;
  unit: string;
  unitPrice: number;
  quantity: number;
  amount: number;
}

export interface QuotationPayload {
  quoteRef: string;
  issuedAt: Date;
  companyName: string;
  phone: string;
  whatsappNumber: string;
  stockAddress: string;
  serviceAreas: string;
  customerName: string;
  customerPhone: string;
  deliveryLocation: string;
  notes?: string;
  items: QuotationLineItem[];
  totalAmount: number;
}

const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const numberFormatter = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 0,
});

export function formatInr(amount: number): string {
  return inrFormatter.format(Math.round(amount));
}

export function formatPdfRs(amount: number): string {
  return `Rs. ${numberFormatter.format(Math.round(amount))}`;
}

export function buildQuotationRef(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  const suffix = String((date.getHours() * 3600 + date.getMinutes() * 60 + date.getSeconds()) % 9000 + 1000);
  return `SSM-QT-${y}${m}${d}-${suffix}`;
}

export function formatDisplayDate(date: Date): string {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

interface CompactWirePayload {
  r: string;
  t: number;
  n: string;
  p: string;
  l: string;
  o?: string;
  i: Array<[string, string, string, number, number]>;
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let idx = 0; idx < bytes.length; idx += 1) {
    binary += String.fromCharCode(bytes[idx]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlToBytes(token: string): Uint8Array {
  const padded = token.replace(/-/g, "+").replace(/_/g, "/");
  const mod = padded.length % 4;
  const base64 = mod === 0 ? padded : padded + "=".repeat(4 - mod);
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let idx = 0; idx < binary.length; idx += 1) {
    bytes[idx] = binary.charCodeAt(idx);
  }
  return bytes;
}

export function encodeQuotationToken(payload: QuotationPayload): string {
  const wire: CompactWirePayload = {
    r: payload.quoteRef.slice(0, 32),
    t: payload.issuedAt.getTime(),
    n: payload.customerName.slice(0, 120),
    p: payload.customerPhone.slice(0, 40),
    l: payload.deliveryLocation.slice(0, 240),
    ...(payload.notes?.trim() ? { o: payload.notes.trim().slice(0, 240) } : {}),
    i: payload.items.slice(0, 15).map((item) => [
      item.materialName.slice(0, 80),
      (item.variantName ?? "").slice(0, 80),
      item.unit.slice(0, 30),
      Math.max(0, Number(item.unitPrice) || 0),
      Math.max(0, Number(item.quantity) || 0),
    ]),
  };
  const jsonBytes = new TextEncoder().encode(JSON.stringify(wire));
  return bytesToBase64Url(jsonBytes);
}

export function decodeQuotationToken(
  token: string,
  defaults: {
    companyName: string;
    phone: string;
    whatsappNumber: string;
    stockAddress: string;
    serviceAreas: string;
  }
): QuotationPayload | null {
  if (!token || token.length > 8192) return null;
  try {
    const jsonBytes = base64UrlToBytes(token);
    const parsed = JSON.parse(new TextDecoder().decode(jsonBytes)) as Partial<CompactWirePayload>;
    if (!parsed || !Array.isArray(parsed.i) || parsed.i.length === 0) {
      return null;
    }

    const items: QuotationLineItem[] = [];
    for (const entry of parsed.i.slice(0, 15)) {
      if (!Array.isArray(entry) || entry.length < 5) continue;
      const materialName = String(entry[0] ?? "").trim().slice(0, 80);
      const variantName = String(entry[1] ?? "").trim().slice(0, 80);
      const unit = String(entry[2] ?? "Units").trim().slice(0, 30) || "Units";
      const unitPrice = Number(entry[3]);
      const quantity = Number(entry[4]);
      if (
        !materialName ||
        !Number.isFinite(unitPrice) ||
        unitPrice < 0 ||
        !Number.isFinite(quantity) ||
        quantity <= 0
      ) {
        continue;
      }
      items.push({
        materialName,
        ...(variantName ? { variantName } : {}),
        unit,
        unitPrice,
        quantity,
        amount: Math.round(unitPrice * quantity),
      });
    }

    if (items.length === 0) return null;

    const totalAmount = items.reduce((sum, item) => sum + item.amount, 0);
    const timestamp = Number(parsed.t);
    const issuedAt =
      Number.isFinite(timestamp) && timestamp > 0 ? new Date(timestamp) : new Date();
    const rawRef = String(parsed.r ?? "").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 32);

    return {
      quoteRef: rawRef || buildQuotationRef(issuedAt),
      issuedAt,
      companyName: defaults.companyName,
      phone: defaults.phone,
      whatsappNumber: defaults.whatsappNumber,
      stockAddress: defaults.stockAddress,
      serviceAreas: defaults.serviceAreas,
      customerName: String(parsed.n ?? "").trim().slice(0, 120),
      customerPhone: String(parsed.p ?? "").trim().slice(0, 40),
      deliveryLocation: String(parsed.l ?? "").trim().slice(0, 240),
      ...(parsed.o ? { notes: String(parsed.o).trim().slice(0, 240) } : {}),
      items,
      totalAmount,
    };
  } catch {
    return null;
  }
}

/**
 * Formats a concise WhatsApp share message carrying the clickable PDF quotation URL straight to the owner.
 */
export function formatWhatsAppPdfShare(
  payload: QuotationPayload,
  pdfUrl: string
): string {
  const divider = "━━━━━━━━━━━━━━━━━━━━━━━━━━";
  const summaryLines = payload.items.map((item, idx) => {
    const title = item.variantName
      ? `${item.materialName} (${item.variantName})`
      : item.materialName;
    return `${idx + 1}. ${title} — ${item.quantity} ${item.unit} (*${formatInr(item.amount)}*)`;
  });

  return [
    `*${payload.companyName.toUpperCase()} — PDF QUOTATION*`,
    `*Quote Ref:* \`${payload.quoteRef}\``,
    `*Date:* ${formatDisplayDate(payload.issuedAt)}`,
    divider,
    `*Official PDF Quotation Link:*`,
    pdfUrl,
    divider,
    `*Customer:* ${payload.customerName || "Walk-in / Site Inquiry"} (${payload.customerPhone || "No Phone"})`,
    `*Delivery Site:* ${payload.deliveryLocation || "To be confirmed"}`,
    ``,
    `*Items:*`,
    ...summaryLines,
    ``,
    `*ESTIMATED TOTAL:* *${formatInr(payload.totalAmount)}*`,
  ].join("\n");
}

/**
 * Formats a clean, structured, document-style quotation for WhatsApp.
 */
export function formatWhatsAppQuotation(
  payload: QuotationPayload,
  pdfUrl?: string
): string {
  const divider = "━━━━━━━━━━━━━━━━━━━━━━━━━━";
  const itemBlocks = payload.items.map((item, idx) => {
    const title = item.variantName
      ? `${item.materialName} (${item.variantName})`
      : item.materialName;
    return [
      `${idx + 1}. *${title}*`,
      `    Rate: ${formatInr(item.unitPrice)} / ${item.unit}  ×  Qty: ${item.quantity} ${item.unit}`,
      `    Line Total: *${formatInr(item.amount)}*`,
    ].join("\n");
  });

  const lines = [
    `*${payload.companyName.toUpperCase()} — QUOTATION / ESTIMATE*`,
    `_Direct Quarry & Stockyard Material Supply_`,
    divider,
    `*Quote Ref:* \`${payload.quoteRef}\``,
    `*Date:* ${formatDisplayDate(payload.issuedAt)}`,
    `*Stock Yard:* ${payload.stockAddress}`,
    `*Service Area:* ${payload.serviceAreas}`,
    `*Dispatch Phone:* ${payload.phone}`,
    divider,
    ``,
    `*CUSTOMER & DELIVERY SITE*`,
    `• *Customer:* ${payload.customerName || "Walk-in / Site Inquiry"}`,
    `• *Phone:* ${payload.customerPhone || "Not provided"}`,
    `• *Delivery Site:* ${payload.deliveryLocation || "To be confirmed"}`,
    ...(payload.notes ? [`• *Site Note:* ${payload.notes}`] : []),
    ``,
    `*ITEMIZED ESTIMATE*`,
    ...itemBlocks,
    ``,
    divider,
    `*Material Subtotal:* ${formatInr(payload.totalAmount)}`,
    `*Freight / Unloading:* Based on site distance`,
    `*ESTIMATED TOTAL:* *${formatInr(payload.totalAmount)}*`,
    divider,
    ...(pdfUrl ? [``, `*View / Download PDF Copy:*`, pdfUrl] : []),
    ``,
    `*DISPATCH TERMS*`,
    `• Rates reflect live yard pricing; final bill matches weighbridge/unit slip.`,
    `• Same-day tipper slots available across ${payload.serviceAreas}.`,
    `_Generated via ${payload.companyName} Online Quick Quotation_`,
  ];

  return lines.join("\n");
}

function sanitizePdfText(input: string): string {
  // PDF Helvetica uses WinAnsiEncoding; strip unsupported characters safely.
  const ascii = input
    .replace(/₹/g, "Rs. ")
    .replace(/[–—]/g, "-")
    .replace(/[•]/g, "*")
    .replace(/[^\x20-\x7E]/g, " ");
  return ascii
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

function wrapText(text: string, maxChars: number): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return ["-"];
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current += ` ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/**
 * Generates a neat, printable A4 PDF 1.4 document with zero external dependencies.
 */
export function generateQuotationPdfBytes(payload: QuotationPayload): Uint8Array {
  const W = 595.28; // A4 width in pt
  const H = 841.89; // A4 height in pt
  const M = 40; // Margin
  const CW = W - M * 2;

  const ops: string[] = [];

  const setFill = (r: number, g: number, b: number) =>
    ops.push(`${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} rg`);
  const setStroke = (r: number, g: number, b: number) =>
    ops.push(`${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} RG`);
  const rectFill = (x: number, y: number, w: number, h: number) =>
    ops.push(`${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`);
  const rectStroke = (x: number, y: number, w: number, h: number, lw = 0.75) =>
    ops.push(`${lw} w ${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re S`);
  const line = (x1: number, y1: number, x2: number, y2: number, lw = 0.75) =>
    ops.push(`${lw} w ${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S`);

  const drawText = (
    text: string,
    x: number,
    y: number,
    size: number,
    bold = false,
    rgb: [number, number, number] = [0.169, 0.129, 0.106]
  ) => {
    setFill(rgb[0], rgb[1], rgb[2]);
    ops.push(
      `BT /${bold ? "F2" : "F1"} ${size} Tf ${x.toFixed(2)} ${y.toFixed(2)} Td (${sanitizePdfText(text)}) Tj ET`
    );
  };

  const drawRightText = (
    text: string,
    rightX: number,
    y: number,
    size: number,
    bold = false,
    rgb: [number, number, number] = [0.169, 0.129, 0.106]
  ) => {
    const clean = sanitizePdfText(text);
    const approxCharWidth = size * (bold ? 0.54 : 0.5);
    const estWidth = clean.length * approxCharWidth;
    drawText(text, Math.max(M, rightX - estWidth), y, size, bold, rgb);
  };

  // Top chestnut header band
  const headerH = 98;
  const headerY = H - headerH;
  setFill(0.467, 0.286, 0.212); // #774936
  rectFill(0, headerY, W, headerH);

  // Subtle warm gold/sand bottom trim under header
  setFill(0.89, 0.835, 0.792); // #E3D5CA
  rectFill(0, headerY - 4, W, 4);

  // Company Identity (Left)
  drawText(payload.companyName.toUpperCase(), M, H - 38, 21, true, [1, 1, 1]);
  drawText(
    "Direct Quarry & Stockyard Construction Material Supply",
    M,
    H - 55,
    9.5,
    false,
    [0.95, 0.9, 0.86]
  );
  drawText(
    `Stock Yard: ${payload.stockAddress}  |  Dispatch: ${payload.phone}`,
    M,
    H - 72,
    8.5,
    false,
    [0.98, 0.94, 0.91]
  );
  drawText(
    `Serving: ${payload.serviceAreas}`,
    M,
    H - 85,
    8.5,
    false,
    [0.95, 0.88, 0.83]
  );

  // Quotation badge (Right)
  drawRightText("QUICK QUOTATION", W - M, H - 36, 13, true, [1, 1, 1]);
  drawRightText(`Ref: ${payload.quoteRef}`, W - M, H - 54, 9, true, [0.98, 0.94, 0.91]);
  drawRightText(`Date: ${formatDisplayDate(payload.issuedAt)}`, W - M, H - 68, 8.5, false, [0.95, 0.9, 0.86]);
  drawRightText("Valid: Same-Day Live Rate", W - M, H - 81, 8.5, false, [0.95, 0.9, 0.86]);

  // Customer & Delivery Info Cards
  let cursorY = headerY - 26;
  const cardH = 82;
  const gap = 14;
  const halfW = (CW - gap) / 2;

  setFill(0.976, 0.961, 0.949); // #F9F5F2
  setStroke(0.839, 0.78, 0.737); // #D6C7BC
  rectFill(M, cursorY - cardH, halfW, cardH);
  rectStroke(M, cursorY - cardH, halfW, cardH, 0.75);

  rectFill(M + halfW + gap, cursorY - cardH, halfW, cardH);
  rectStroke(M + halfW + gap, cursorY - cardH, halfW, cardH, 0.75);

  drawText("PREPARED FOR (CUSTOMER)", M + 12, cursorY - 18, 8, true, [0.467, 0.286, 0.212]);
  drawText(payload.customerName || "Valued Customer", M + 12, cursorY - 36, 11, true);
  drawText(`Phone: ${payload.customerPhone || "Not Provided"}`, M + 12, cursorY - 52, 9.5, false, [0.36, 0.3, 0.26]);
  drawText("Order Type: Tipper Load / Retail", M + 12, cursorY - 67, 8.5, false, [0.43, 0.36, 0.32]);

  const rightCardX = M + halfW + gap;
  drawText("DELIVERY SITE ADDRESS", rightCardX + 12, cursorY - 18, 8, true, [0.467, 0.286, 0.212]);
  const locLines = wrapText(payload.deliveryLocation || "To be confirmed", 36).slice(0, 3);
  locLines.forEach((locLine, idx) => {
    drawText(locLine, rightCardX + 12, cursorY - 36 - idx * 14, 9.5, idx === 0);
  });

  // Table Title
  cursorY -= cardH + 26;
  drawText("ITEMIZED MATERIAL ESTIMATE", M, cursorY, 10, true, [0.467, 0.286, 0.212]);
  cursorY -= 10;

  // Table Header
  const colSno = M;
  const colDesc = M + 28;
  const colUnit = M + 235;
  const colRate = M + 388;
  const colQty = M + 436;
  const colAmt = W - M - 10;

  const thH = 26;
  setFill(0.467, 0.286, 0.212);
  rectFill(M, cursorY - thH, CW, thH);

  drawText("#", colSno + 10, cursorY - 17, 8.5, true, [1, 1, 1]);
  drawText("Material & Specification", colDesc, cursorY - 17, 8.5, true, [1, 1, 1]);
  drawText("Unit", colUnit, cursorY - 17, 8.5, true, [1, 1, 1]);
  drawRightText("Rate", colRate, cursorY - 17, 8.5, true, [1, 1, 1]);
  drawRightText("Qty", colQty, cursorY - 17, 8.5, true, [1, 1, 1]);
  drawRightText("Amount", colAmt, cursorY - 17, 8.5, true, [1, 1, 1]);

  cursorY -= thH;

  // Table Rows
  const maxRows = Math.min(payload.items.length, 10);
  for (let i = 0; i < maxRows; i += 1) {
    const item = payload.items[i];
    const desc = item.variantName
      ? `${item.materialName} (${item.variantName})`
      : item.materialName;
    const descLines = wrapText(desc, 34).slice(0, 2);
    const unitText = item.unit.length > 13 ? `${item.unit.slice(0, 12)}.` : item.unit;
    const rowH = descLines.length > 1 ? 38 : 28;

    if (i % 2 === 1) {
      setFill(0.98, 0.969, 0.961);
      rectFill(M, cursorY - rowH, CW, rowH);
    }
    setStroke(0.87, 0.82, 0.78);
    rectStroke(M, cursorY - rowH, CW, rowH, 0.5);

    const textY = cursorY - 18;
    drawText(String(i + 1), colSno + 10, textY, 9.5, true, [0.467, 0.286, 0.212]);
    descLines.forEach((dLine, lineIdx) => {
      drawText(dLine, colDesc, textY - lineIdx * 12, 9.5, lineIdx === 0);
    });
    drawText(unitText, colUnit, textY, 9, false, [0.36, 0.3, 0.26]);
    drawRightText(formatPdfRs(item.unitPrice), colRate, textY, 9, false);
    drawRightText(String(item.quantity), colQty, textY, 9, true);
    drawRightText(formatPdfRs(item.amount), colAmt, textY, 9.5, true);

    cursorY -= rowH;
  }

  // Summary Box (Right-aligned)
  cursorY -= 18;
  const sumW = 240;
  const sumX = W - M - sumW;
  const sumH = 84;

  setFill(0.976, 0.961, 0.949);
  setStroke(0.839, 0.78, 0.737);
  rectFill(sumX, cursorY - sumH, sumW, sumH);
  rectStroke(sumX, cursorY - sumH, sumW, sumH, 0.75);

  drawText("Material Subtotal", sumX + 12, cursorY - 20, 9, false, [0.36, 0.3, 0.26]);
  drawRightText(formatPdfRs(payload.totalAmount), sumX + sumW - 12, cursorY - 20, 9.5, true);

  drawText("Delivery / Unloading", sumX + 12, cursorY - 38, 9, false, [0.36, 0.3, 0.26]);
  drawRightText("Per site distance", sumX + sumW - 12, cursorY - 38, 8.5, false, [0.43, 0.36, 0.32]);

  // Grand total bar inside summary box
  setFill(0.467, 0.286, 0.212);
  rectFill(sumX, cursorY - sumH, sumW, 30);
  drawText("ESTIMATED TOTAL", sumX + 12, cursorY - 73, 9.5, true, [1, 1, 1]);
  drawRightText(formatPdfRs(payload.totalAmount), sumX + sumW - 12, cursorY - 73, 12, true, [1, 1, 1]);

  // Notes & Terms (Left of summary or below)
  const termsStartY = cursorY - sumH - 32;
  setStroke(0.839, 0.78, 0.737);
  line(M, termsStartY + 14, W - M, termsStartY + 14, 0.75);

  drawText("TERMS & DISPATCH NOTES", M, termsStartY, 9, true, [0.467, 0.286, 0.212]);
  const terms = [
    "1. Prices reflect current live stockyard rates; final amount is confirmed based on unloading site distance.",
    "2. Load measurement is verified via weighbridge slip / standard cubic-foot body gauge at dispatch.",
    `3. Direct tipper delivery available across ${payload.serviceAreas} (6:00 AM - 8:00 PM daily).`,
    "4. This is a system-generated proforma estimate from SSM Transport Quick Quotation.",
  ];
  terms.forEach((term, idx) => {
    drawText(term, M, termsStartY - 16 - idx * 13, 8.5, false, [0.36, 0.3, 0.26]);
  });

  if (payload.notes?.trim()) {
    const noteLines = wrapText(`Customer Note: ${payload.notes.trim()}`, 88).slice(0, 2);
    noteLines.forEach((nl, idx) => {
      drawText(nl, M, termsStartY - 74 - idx * 12, 8.5, false, [0.25, 0.2, 0.17]);
    });
  }

  // Footer band
  setFill(0.95, 0.91, 0.875);
  rectFill(0, 0, W, 38);
  drawText(
    `${payload.companyName}  |  ${payload.stockAddress}  |  Call / WhatsApp: ${payload.phone}`,
    M,
    15,
    8.5,
    true,
    [0.467, 0.286, 0.212]
  );

  const streamContent = ops.join("\n");
  const encoder = new TextEncoder();
  const streamBytes = encoder.encode(streamContent);

  const objects: string[] = [
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
    "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W.toFixed(2)} ${H.toFixed(2)}] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n`,
    "4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n",
    "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\nendobj\n",
    `6 0 obj\n<< /Length ${streamBytes.length} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
  ];

  const header = "%PDF-1.4\n";
  let currentOffset = encoder.encode(header).length;
  const offsets: number[] = [];

  for (const obj of objects) {
    offsets.push(currentOffset);
    currentOffset += encoder.encode(obj).length;
  }

  const xrefOffset = currentOffset;
  const xrefEntries = [
    "0000000000 65535 f \n",
    ...offsets.map((off) => `${String(off).padStart(10, "0")} 00000 n \n`),
  ].join("");

  const trailer = `xref\n0 ${objects.length + 1}\n${xrefEntries}trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  return encoder.encode(header + objects.join("") + trailer);
}

export function generateQuotationPdfBlob(payload: QuotationPayload): Blob {
  const bytes = generateQuotationPdfBytes(payload);
  return new Blob([bytes.buffer as ArrayBuffer], { type: "application/pdf" });
}
