This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Owner sign-in and quotation sharing

Set these server-side variables in `.env.local` for development and in the deployment environment for production.

| Variable | Purpose |
| --- | --- |
| `OWNER_PASSWORD` | Password for `/owner`. Use a unique, strong password. |
| `UPSTASH_REDIS_REST_URL` | HTTPS REST URL of the Upstash Redis database for this environment. |
| `UPSTASH_REDIS_REST_TOKEN` | Write-capable REST token for that database. |
| `SESSION_VERSION` | Optional. Change this on all instances together to invalidate every owner session. |
| `OWNER_LOGIN_PROXY_SECRET` | Required when the app relies on Cloudflare or another reverse proxy for the client IP. Leave it unset for direct Vercel hosting. |

Use the same Redis database across app instances, with a separate database for each environment. Session and quotation lookups go to the Redis primary. Owner sessions expire after 24 hours and logout deletes the session immediately. After five failed attempts from a client IP, the login rejects further attempts for the remainder of its 15-minute window.

For Cloudflare, use a trusted proxy that overwrites `X-Owner-Login-Proxy-Secret` with the configured secret and supplies Cloudflare's `CF-Connecting-IP`. Keep the secret server-side and restrict origin access to the trusted proxy where possible. Direct Vercel hosting uses `X-Vercel-Forwarded-For` when the Vercel system environment variables are available. Outside Vercel, production sign-in requires the trusted proxy configuration.

Bypass edge caching for `/owner`, `/portal` and its subpaths, and `/api/`. When using Cloudflare Access, keep the PDF endpoint reachable to recipients. Avoid logging the PDF link's `q` query parameter. It grants access to the PDF for seven days, and recipients can forward it during that period.

Existing owner sessions require a fresh login after deployment. Old PDF links return HTTP 410. Generate new links for quotes that still need to be shared. Old portal bookmarks redirect to `/owner`. This app no longer uses `OWNER_PORTAL_KEY`, `AUTH_SECRET`, or `QUOTE_SIGNING_SECRET`. Rotate the historical portal-key value anywhere else it was used.
