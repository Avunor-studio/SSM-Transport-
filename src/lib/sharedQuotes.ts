import type { QuotationPayload } from "./quotePdf";
import { createOpaqueId, readFromPrimary, securityKey, storeWithExpiry } from "./securityStore";

const QUOTE_LIFETIME_SECONDS = 7 * 24 * 60 * 60;

export async function createQuoteShare(payload: QuotationPayload) {
  const id = createOpaqueId();
  const expiresAt = new Date(Date.now() + QUOTE_LIFETIME_SECONDS * 1000).toISOString();
  await storeWithExpiry(securityKey("quote", id), JSON.stringify(payload), QUOTE_LIFETIME_SECONDS);
  return { id, expiresAt };
}

export async function getSharedQuote(id: string): Promise<QuotationPayload | null> {
  const value = await readFromPrimary(securityKey("quote", id));
  if (!value) return null;

  const payload = JSON.parse(value) as Omit<QuotationPayload, "issuedAt"> & { issuedAt: string };
  return { ...payload, issuedAt: new Date(payload.issuedAt) };
}
