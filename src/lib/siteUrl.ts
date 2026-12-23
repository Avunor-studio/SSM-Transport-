export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://www.ssm-transport.in"
).replace(/\/+$/, "");
