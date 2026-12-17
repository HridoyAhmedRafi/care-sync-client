# CareSync Client — Progress

## Project overview

Next.js client for CareSync, a healthcare appointment booking and telehealth platform. Separate repository from the Express API server (`../care-sync-server`); never create a monorepo or nest one repo inside the other. Stack: Next.js 16.5.3 (App Router), React 19.3.1, TypeScript, Tailwind CSS v4 (through the `@tailwindcss/turbopack` loader in `next.config.ts`), shadcn/ui `base-nova` style using `@base-ui/react` primitives, Lucide React, Better Auth client/server packages, MongoDB native driver. Motion/Framer Motion is planned but not installed yet.

## Current development phase

Phase 1 — Repository inspection and architecture planning (complete, awaiting user approval before implementation).

Repository state: initialized and partially developed. Only skeleton pages, a Better Auth + MongoDB setup, and one shadcn Button exist. Root `src/app/page.tsx` is a placeholder. No feature implementation yet.

## Completed tasks

- Phase 1 inspection of repository structure, dependencies, configs, git state, and existing code.
- Existing Next.js/Tailwind v4/shadcn setup verified.
- Better Auth email/password + MongoDB adapter baseline present (uncommitted architectural decision pending on whether auth stays here or moves to Express).
- Created `AGENTS.md` with verified developer/architecture notes (uncommitted).
- Created this `PROGRESS.md`.

## Pending tasks

- Await architecture/roadmap approval (authentication split, payment flow, collection design, API contract).
- Scaffold design system/layout, Motion, shared API client, validation/type sharing strategy.
- Implement auth UI and role-aware routing once auth architecture is approved.
- Implement doctor discovery, department/clinic browsing, booking flow, Stripe Checkout redirect, patient dashboard, prescriptions, reviews, AI Health Assistant UI, admin dashboards.
- Add environment validation, error/loading states, production deployment config for Vercel.

## Known issues

- `src/lib/auth-client.ts` calls `createAuthClient` twice; `signIn`, `signUp`, `useSession` are exported from the second unconfigured client, so `baseURL` applies only to the unused `authClient`. Fix when auth work begins.
- `src/lib/auth.ts` connects to MongoDB at module load with fixed database `care-sync-db` and Better Auth schema on the client side; architecture plan recommends consolidating auth on the Express backend. Do not build more client-side auth server code until that decision is approved.
- `README.md` is still default create-next-app boilerplate; treat config/scripts/code as source of truth.
- No test suite, no typecheck script (use `npx tsc --noEmit` after `npm run dev`/`npm run build` generates `.next/types`).
- Next 16.5.3 has breaking changes; consult `node_modules/next/dist/docs/` before using framework APIs. Keep the auto-managed blocks in `AGENTS.md`.
- Uncommitted work exists in the working tree (`AGENTS.md` modified; `PROGRESS.md` untracked). Do not discard blindly or make commits without approval.

## Important architectural decisions

- Client and server stay completely separate repositories; no monorepo.
- Use Next.js App Router with Tailwind CSS v4 + shadcn (`base-nova`, `@base-ui/react`, `cn` package), Lucide, and Motion (to be installed).
- Auth architecture is under review: recommended approach is Better Auth hosted on the Express backend with JWT/JWKS verification; client consumes API via Bearer tokens/secure session strategy. See Phase 1 architecture plan; pending approval.
- Payments: Stripe Checkout + backend-verified webhooks only; never SSLCommerz; never trust client payment success.
- AI calls go through backend only; API keys never exposed to client.
- Deployment: Vercel for client, Render for server, MongoDB Atlas for database.
- Env vars in `.env` (gitignored): `MONGODB_URI`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`. Never print or commit secret values. Do not modify `.env` files during planning phases.

## Next recommended task

Get user approval on the Phase 1 architecture plan (especially the auth ownership decision). Then begin Phase 2: minimal client foundation — env/config cleanup, shared API client and types strategy, layout/design tokens, and route shell — without implementing features until the corresponding roadmap phase.

## Development notes for another AI coding agent

- Work only inside `care-sync-client`; the server lives in `../care-sync-server`.
- Read `AGENTS.md` first; preserve its Next.js auto-managed blocks.
- Scripts: `npm run dev`, `npm run build`, `npm run start`, `npm run lint`, `npx tsc --noEmit` (no tests or lint:fix).
- Check `git status` before editing; there may be uncommitted user changes. No commits unless explicitly asked.
- Never expose `.env` contents or secrets.
- Follow the modular backend API contract; avoid client-side direct MongoDB access.
- Update this file as phases complete; do not overwrite history blindly.
