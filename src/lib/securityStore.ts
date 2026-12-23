import { createHash, randomBytes } from "node:crypto";

export function securityKey(scope: string, value: string): string {
  const digest = createHash("sha256").update(value).digest("hex");
  return `ssm:security:${scope}:${digest}`;
}

export function createOpaqueId(): string {
  return randomBytes(32).toString("hex");
}

export function isOpaqueId(value: string | null | undefined): value is string {
  return typeof value === "string" && value.length === 64 && /^[0-9a-f]+$/.test(value);
}

export async function redisCommand<T>(...command: (string | number)[]): Promise<T> {
  const endpoint = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!endpoint || !token) {
    throw new Error("Security store is not configured");
  }

  const url = new URL(endpoint);
  if (url.protocol !== "https:") {
    throw new Error("Security store requires HTTPS");
  }

  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(command),
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error("Security store request failed");

  const data = (await response.json()) as { result?: T; error?: unknown } | null;
  if (!data || data.error || data.result === undefined) {
    throw new Error("Security store command failed");
  }
  return data.result;
}

export function readFromPrimary(key: string): Promise<string | null> {
  // Redis routes EVAL to the primary. An ordinary GET can see stale replica data.
  return redisCommand("EVAL", "return redis.call('GET', KEYS[1])", 1, key);
}

export async function storeWithExpiry(key: string, value: string, seconds: number) {
  const result = await redisCommand("SET", key, value, "EX", seconds, "NX");
  if (result !== "OK") throw new Error("Could not create security record");
}
