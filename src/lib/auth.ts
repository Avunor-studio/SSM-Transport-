import { cookies } from "next/headers";
import {
  createOpaqueId,
  isOpaqueId,
  readFromPrimary,
  redisCommand,
  securityKey,
  storeWithExpiry,
} from "./securityStore";

export const SESSION_COOKIE_NAME = "avunor_owner_session";
export const SESSION_MAX_AGE_SECONDS = 24 * 60 * 60;

function sessionKey(token: string): string {
  const version = process.env.SESSION_VERSION?.trim() || "1";
  return securityKey("session", JSON.stringify([version, token]));
}

export async function createSessionToken(): Promise<string> {
  const token = createOpaqueId();
  await storeWithExpiry(sessionKey(token), "owner", SESSION_MAX_AGE_SECONDS);
  return token;
}

export async function revokeSessionToken(token: string | undefined): Promise<void> {
  if (isOpaqueId(token)) {
    await redisCommand("DEL", sessionKey(token));
  }
}

export async function isOwnerAuthenticated(): Promise<boolean> {
  const token = (await cookies()).get(SESSION_COOKIE_NAME)?.value;
  if (!isOpaqueId(token)) return false;

  try {
    return (await readFromPrimary(sessionKey(token))) === "owner";
  } catch {
    console.error("Owner session lookup failed");
    return false;
  }
}
