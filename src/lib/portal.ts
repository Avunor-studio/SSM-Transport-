import crypto from "crypto";

export function verifyPortalSecret(candidate: string): boolean {
  const expected = process.env.OWNER_PORTAL_KEY?.trim();
  if (!expected || typeof candidate !== "string" || !candidate) {
    return false;
  }

  const a = crypto.createHash("sha256").update(candidate, "utf8").digest();
  const b = crypto.createHash("sha256").update(expected, "utf8").digest();
  return crypto.timingSafeEqual(a, b);
}
