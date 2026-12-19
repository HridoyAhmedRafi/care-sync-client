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

## Related documentation

- [Server setup and environment variables](../care-sync-server/README.md)
- [Client agent and architecture notes](./AGENTS.md)
- [Project progress](./PROGRESS.md)
