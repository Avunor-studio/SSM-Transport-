/**
 * Same-origin CSRF check and cookie security helpers for API routes.
 */

function normalizeHost(value: string | null | undefined): string | null {
  if (!value) return null;
  const trimmed = value.trim().toLowerCase();
  return trimmed || null;
}

function getAllowedHosts(request: Request): Set<string> {
  const allowed = new Set<string>();

  const hostHeader = normalizeHost(request.headers.get("host"));
  if (hostHeader) {
    allowed.add(hostHeader);
  } else {
    try {
      const reqHost = normalizeHost(new URL(request.url).host);
      if (reqHost) allowed.add(reqHost);
    } catch {
      // ignore malformed request.url
    }
  }

  const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configuredSiteUrl) {
    try {
      const configuredHost = normalizeHost(new URL(configuredSiteUrl).host);
      if (configuredHost) allowed.add(configuredHost);
    } catch {
      // ignore malformed env URL
    }
  }

  return allowed;
}

/**
 * Verifies state-changing browser requests come from the same origin.
 * Rejects cross-site Sec-Fetch-Site values and mismatched or "null" Origin headers.
 * Requests without either header (e.g., non-browser CLI clients) are permitted;
 * browser requests always send at least one on cross-origin mutations.
 */
export function verifySameOrigin(request: Request): boolean {
  const secFetchSite = request.headers.get("sec-fetch-site")?.trim().toLowerCase();
  if (secFetchSite && secFetchSite !== "same-origin" && secFetchSite !== "none") {
    return false;
  }

  const origin = request.headers.get("origin");
  if (origin === null) {
    return true;
  }

  const trimmedOrigin = origin.trim();
  if (!trimmedOrigin || trimmedOrigin.toLowerCase() === "null") {
    return false;
  }

  let originUrl: URL;
  try {
    originUrl = new URL(trimmedOrigin);
  } catch {
    return false;
  }

  if (isSecureCookie(request) && originUrl.protocol !== "https:") {
    return false;
  }

  const allowedHosts = getAllowedHosts(request);
  return allowedHosts.has(originUrl.host.toLowerCase());
}

function isLoopbackHost(hostHeader: string | null): boolean {
  if (!hostHeader) return false;
  const raw = hostHeader.trim().toLowerCase();
  // Strip port for IPv4/hostname and keep bracketed IPv6 safe.
  const hostname = raw.startsWith("[")
    ? raw.slice(0, raw.indexOf("]") + 1)
    : raw.split(":")[0];
  return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "[::1]";
}

/**
 * Forces Secure cookies in production for non-loopback hosts instead of trusting
 * spoofable x-forwarded-proto headers alone.
 */
export function isSecureCookie(request: Request): boolean {
  try {
    if (new URL(request.url).protocol === "https:") {
      return true;
    }
  } catch {
    // ignore malformed URL
  }

  const host = request.headers.get("host");
  if (process.env.NODE_ENV === "production" && !isLoopbackHost(host)) {
    return true;
  }

  return (
    request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim().toLowerCase() ===
    "https"
  );
}
