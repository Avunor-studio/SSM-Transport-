import { createHash, timingSafeEqual } from "node:crypto";
import { isIP } from "node:net";
import { redisCommand, securityKey } from "./securityStore";

const MAX_FAILED_ATTEMPTS = 5;
const WINDOW_SECONDS = 15 * 60;

const CHECK_LOGIN_ATTEMPT = `
local attempts = tonumber(redis.call("GET", KEYS[1]) or "0")
if attempts >= tonumber(ARGV[1]) then
  return math.max(redis.call("TTL", KEYS[1]), 1)
end
if ARGV[3] == "1" then
  redis.call("DEL", KEYS[1])
elseif attempts == 0 then
  redis.call("SET", KEYS[1], "1", "EX", ARGV[2])
else
  redis.call("INCR", KEYS[1])
end
return 0
`;

function matchesSecret(candidate: string, expected: string): boolean {
  const provided = createHash("sha256").update(candidate).digest();
  const configured = createHash("sha256").update(expected).digest();
  return timingSafeEqual(provided, configured);
}

function normalizeIp(value: string | null): string | null {
  const ip = value?.trim();
  if (!ip || ip.includes("%")) return null;
  const version = isIP(ip);
  if (version === 4) return ip;
  if (version === 6) return new URL(`http://[${ip}]`).hostname;
  return null;
}

export function getLoginClient(request: Request): string | null {
  const proxySecret = process.env.OWNER_LOGIN_PROXY_SECRET?.trim();
  if (proxySecret) {
    const provided = request.headers.get("x-owner-login-proxy-secret");
    if (!provided || !matchesSecret(provided, proxySecret)) return null;
    return normalizeIp(request.headers.get("cf-connecting-ip"));
  }

  if (process.env.VERCEL === "1") {
    return normalizeIp(request.headers.get("x-vercel-forwarded-for"));
  }

  return process.env.NODE_ENV === "production" ? null : "local";
}

export function verifyOwnerPassword(candidate: string): boolean {
  const expected = process.env.OWNER_PASSWORD?.trim();
  if (!expected) throw new Error("Owner password is not configured");
  return matchesSecret(candidate, expected);
}

export async function checkLoginAttempt(client: string, validPassword: boolean) {
  const retryAfter = await redisCommand<number>(
    "EVAL",
    CHECK_LOGIN_ATTEMPT,
    1,
    securityKey("login", client),
    MAX_FAILED_ATTEMPTS,
    WINDOW_SECONDS,
    validPassword ? "1" : "0"
  );
  if (!Number.isInteger(retryAfter) || retryAfter < 0) {
    throw new Error("Invalid login rate limit response");
  }
  return retryAfter;
}
