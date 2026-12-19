# CareSync Client

CareSync is a healthcare appointment and provider-discovery platform. This
repository contains the Next.js web client; the API is maintained separately in
[`care-sync-server`](../care-sync-server).

## Features

- Patient and Doctor/Clinic registration, email/password authentication, and
  optional Google sign-in.
- Doctor and clinic discovery, department browsing, appointment booking, and
  patient appointment management.
- Operator tools for profiles, availability, appointments, prescriptions,
  reviews, and analytics.
- Admin tools for operator/provider approval, appointment oversight, review
  moderation, payment audit, and platform analytics.
- Stripe-hosted checkout and the patient AI Health Assistant, both backed by the
  Express API. Gemini requests and all provider API keys remain server-side.
- Branded loading, empty, not-found, and error states.

The client does not connect to MongoDB or implement authentication endpoints.
Authentication and authorization are owned by the API.

## Technology

- Next.js 16 App Router, React 19, and TypeScript
- Tailwind CSS v4 and shadcn/ui (`base-nova` with `@base-ui/react`)
- Better Auth client SDK, Lucide React, and Sonner
- npm with `package-lock.json`

## Repository layout

```text
src/
  app/          App Router pages, layouts, and route-level UI
  components/   Feature, layout, shared, and UI components
  hooks/        React hooks
  lib/          Auth client, API helpers, and shared utilities
  types/        Shared client-side TypeScript types
```

The server repository contains the Express API, Better Auth configuration,
MongoDB Native Driver data access, and integrations. Keep the two repositories
separate.

## Requirements

- Node.js compatible with the installed Next.js version
- npm
- The CareSync Express API and its MongoDB database for data-backed features

Google OAuth, ImgBB image uploads, Stripe payments, and Gemini AI require their
respective server-side configuration. The client itself needs no provider
secrets or Stripe keys.

## Local setup

1. Install dependencies:

   ```sh
   npm ci
   ```

2. Create a local environment file from the safe example:

   ```sh
   cp .env.example .env.local
   ```

   On Windows PowerShell, use `Copy-Item .env.example .env.local`.

3. Keep the default local API URL if the server is listening on port 5000.
   Otherwise set `NEXT_PUBLIC_API_URL` to the server's base URL. This is a
   browser-visible URL, not a secret. Never put API keys, auth secrets, or
   database credentials in a `NEXT_PUBLIC_*` variable.

4. Start the server separately, then run the client:

   ```sh
   npm run dev
   ```

   Open <http://localhost:3000>.

The API uses cookie-based Better Auth sessions and allows client origins listed
in its `CLIENT_URL` setting. For local sign-in, ensure that setting includes
`http://localhost:3000`.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create a production build (uses the webpack build command in `package.json`) |
| `npm run start` | Serve a previously built app |
| `npm run lint` | Run ESLint |
| `npx tsc --noEmit` | Run TypeScript checking; generated Next route types may require running dev or build first |

There is no client test script configured in `package.json`.

## Environment

Copy `.env.example` to `.env.local` and set:

| Variable | Purpose | Local example |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Base URL for Better Auth and the Express API. It is included in the browser bundle and must not contain a secret. | `http://localhost:5000` |

The API's environment variables and optional integrations are documented in the
server repository's [`README.md`](../care-sync-server/README.md). Do not copy
server secrets into this repository.

## Vercel deployment preparation

The client uses the standard Next.js App Router deployment model and is
compatible with Vercel's Next.js platform integration. No custom server,
rewrites, output directory, or `vercel.json` is required. Vercel serves the
Next.js build; `npm run start` is for running the production build outside
Vercel.

### Vercel project settings

| Setting | Value |
| --- | --- |
| Framework preset | Next.js |
| Root directory | Repository root |
| Package manager | npm (detected from `package-lock.json`) |
| Build command | `npm run build` (the package script runs `next build --webpack`) |
| Output directory | Leave the Next.js default |
| Start command | None; Vercel manages the Next.js runtime |

Do not override the build command with a different bundler or set a custom
output directory. The existing webpack build is compatible with the project's
Tailwind CSS v4 PostCSS pipeline. `next/font/google` downloads font assets at
build time, so the build environment needs access to Google Fonts.

### Production environment

Set `NEXT_PUBLIC_API_URL` in the Vercel project's Production environment to the
public HTTPS **API origin**, for example `https://<api-domain>`. Use the API
origin only: do not append `/api/v1`, `/api/auth`, or a path prefix. The client
adds those paths itself and strips trailing slashes. This public value is
embedded in the client bundle at build time; redeploy after changing it.

`NEXT_PUBLIC_API_URL` is the only environment variable read by client source.
It is public configuration, not a secret. Do not add database URIs, Better
Auth secrets, Google OAuth secrets, Stripe keys, ImgBB keys, or Gemini keys to
Vercel client variables. Those credentials belong on the API server.

### Authentication, OAuth, and API access

- Set the server's `CLIENT_URL` to include the exact production Vercel origin.
  The API must allow credentialed CORS requests from that origin and trust it
  for Better Auth. Add individual preview origins only if preview sign-in is
  needed.
- The client sends Better Auth session cookies with credentialed requests and
  obtains API JWTs from the server. Use HTTPS for both origins. A custom client
  domain and API subdomain under the same registrable domain (for example,
  `app.example.com` and `api.example.com`) is recommended to reduce
  cross-site-cookie restrictions.
- Google OAuth's provider callback is on the API, not the Vercel client:
  `https://<api-domain>/api/auth/callback/google`. Register that exact URI in
  Google Cloud. After OAuth, the client returns to the current browser origin
  and a validated local path; ensure that origin is trusted by the API.
- Public data, authenticated API calls, and profile image uploads all go
  directly from the browser to `NEXT_PUBLIC_API_URL`. Vercel does not proxy
  these requests; the API must be reachable and configured for the client
  origin.

### Image upload note

Images are uploaded through the authenticated API; the ImgBB credential stays
server-side. The client accepts files up to 5 MiB and sends a base64 data URL as
JSON. The current server JSON body limit is 1 MiB, so larger image payloads can
be rejected by the API before reaching ImgBB. This is an existing client/server
limit mismatch, not a Vercel setting; resolve it on the server or lower/compress
the client upload size before relying on larger production uploads.

### Manual deployment steps

1. In Vercel, import the `care-sync-client` repository as a new project and
   confirm the project root and Next.js framework preset.
2. Set `NEXT_PUBLIC_API_URL` to the production API origin for the Production
   environment. Add Preview values only when the server is configured to trust
   those preview origins.
3. Confirm the API's `CLIENT_URL`, Better Auth trusted origins, Google OAuth
   callback, and HTTPS cookie behavior are configured for the chosen domains.
4. Deploy from the Vercel project dashboard and verify public pages, sign-in,
   OAuth, protected API calls, and image uploads.

These are preparation instructions only; no Vercel project was created or
deployed for this milestone.

## Related documentation

- [Server setup and environment variables](../care-sync-server/README.md)
- [Client agent and architecture notes](./AGENTS.md)
- [Project progress](./PROGRESS.md)
