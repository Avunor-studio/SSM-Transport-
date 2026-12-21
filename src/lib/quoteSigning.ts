import crypto from "crypto";

const QUOTE_SIGN_PREFIX = "quote-pdf-v1:";
const MAX_SIGNED_TOKEN_LENGTH = 8400;
const MAX_RAW_TOKEN_LENGTH = 8192;
const BASE64URL_RE = /^[A-Za-z0-9_-]+$/;

function getSigningSecret(): string | null {
  const dedicated = process.env.QUOTE_SIGNING_SECRET?.trim();
  if (dedicated) return dedicated;
  const fallback = process.env.AUTH_SECRET?.trim();
  return fallback ? fallback : null;
}

function computeSignature(rawToken: string, secret: string): string {
  return crypto
    .createHmac("sha256", secret)
    .update(`${QUOTE_SIGN_PREFIX}${rawToken}`, "utf8")
    .digest("base64url");
}

export function signQuotationToken(rawToken: string): string {
  if (
    !rawToken ||
    typeof rawToken !== "string" ||
    rawToken.length > MAX_RAW_TOKEN_LENGTH ||
    !BASE64URL_RE.test(rawToken)
  ) {
    throw new Error("Invalid quotation payload token");
  }

  const secret = getSigningSecret();
  if (!secret) {
    throw new Error("AUTH_SECRET is not configured");
  }

  const sig = computeSignature(rawToken, secret);
  return `${rawToken}.${sig}`;
}

export function verifySignedQuotationToken(signedToken: string): string | null {
  if (
    !signedToken ||
    typeof signedToken !== "string" ||
    signedToken.length > MAX_SIGNED_TOKEN_LENGTH
  ) {
    return null;
  }

  const parts = signedToken.split(".");
  if (parts.length !== 2) return null;

  const [rawToken, providedSig] = parts;
  if (
    !rawToken ||
    !providedSig ||
    rawToken.length > MAX_RAW_TOKEN_LENGTH ||
    !BASE64URL_RE.test(rawToken) ||
    !BASE64URL_RE.test(providedSig)
  ) {
    return null;
  }

  const secret = getSigningSecret();
  if (!secret) return null;

  const expectedSig = computeSignature(rawToken, secret);
  const providedBuf = Buffer.from(providedSig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (providedBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(providedBuf, expectedBuf)) return null;

  return rawToken;
}
