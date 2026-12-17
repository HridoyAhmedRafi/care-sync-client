# CareSync Client — Progress

## Project overview

Next.js client for CareSync, a healthcare appointment booking and telehealth platform. Separate repository from the Express API server (`../care-sync-server`); never create a monorepo or nest one repo inside the other. Stack: Next.js 16.5.3 (App Router), React 19.3.1, TypeScript, Tailwind CSS v4 (through the `@tailwindcss/turbopack` loader in `next.config.ts`), shadcn/ui `base-nova` style using `@base-ui/react` primitives, Lucide React, Better Auth client SDK (auth is owned by the Express backend). Motion/Framer Motion is planned but not installed yet.

## Current development phase

Phase 3 — Authentication Foundation (complete; awaiting approval before Phase 4).

Repository state: Client authentication UI and role-aware protected pages are integrated with the Express Better Auth + JWT backend. No booking/payment business features implemented yet. The existing uncommitted `src/app/page.tsx` home placeholder was preserved.

## Completed tasks

### Phase 1
- Phase 1 inspection of repository structure, dependencies, configs, git state, and existing code.
- Existing Next.js/Tailwind v4/shadcn setup verified.
- Created `AGENTS.md` with verified developer/architecture notes.
- Created this `PROGRESS.md`.

### Phase 3 — Authentication Integration
- Removed the temporary Next.js Better Auth server setup:
  - Deleted `src/app/api/auth/[...all]/route.ts` (Next auth handler).
  - Deleted `src/lib/auth.ts` (Next-side Better Auth + MongoDB server config).
  - Removed unused server-only dependencies `@better-auth/mongo-adapter` and `mongodb` from client `package.json`.
  - Removed `MONGODB_URI`, `BETTER_AUTH_SECRET`, and `BETTER_AUTH_URL` from client `.env`; added only `NEXT_PUBLIC_API_URL=http://localhost:5000` (no secrets in client env).
- Fixed duplicate `createAuthClient` bug in `src/lib/auth-client.ts`:
  - Single configured client pointing at `NEXT_PUBLIC_API_URL`.
  - `jwtClient()` plugin for Better Auth JWT plugin endpoints.
  - `inferAdditionalFields` for `role`, `accountType`, `approvalStatus` user fields.
  - `fetchOptions.credentials = "include"` for cross-origin session cookies.
  - Exports `signIn`, `signUp`, `signOut`, `useSession`, `getSession` from the configured client.
- Added `src/lib/api.ts`:
  - Fetches short-lived JWT from `${NEXT_PUBLIC_API_URL}/api/auth/token` using the HttpOnly Better Auth session cookie.
  - Caches access token in memory only (never localStorage), refreshes before expiry, retries once on `401`, clears cache on sign out.
  - `apiFetch<T>` sends `Authorization: Bearer <jwt>` to `/api/v1/*` and normalizes API errors.
  - `fetchAuthProviders()` reads available providers (email/password + Google configured flag).
- Added auth types in `src/types/auth.ts` (`Role`, `AccountType`, `ApprovalStatus`, `UserProfile`, `AuthProviders`).
- Added shadcn UI components via `npx shadcn add input label card badge`:
  - `src/components/ui/input.tsx`, `label.tsx`, `card.tsx`, `badge.tsx`.
- Added authentication UI:
  - `/login` — email/password login + Google login button (enabled only when server reports Google configured) + link to register.
  - `/register` — Patient vs Doctor/Clinic registration type selection, name/email/password fields, server-assigned role explanation, admin approval notice for Doctor/Clinic.
  - Shared centered auth layout under `src/app/(auth)/`.
- Added role-aware shell and protected pages:
  - `SiteHeader` in root layout shows auth state, role-aware Dashboard / Operator / Admin navigation, and secure Sign out.
  - `src/app/(protected)/layout.tsx` client-side session guard (redirects unauthenticated users to `/login`); API remains authoritative.
  - `/dashboard` — loads `/api/v1/auth/me` via Bearer JWT and displays profile, role, account type, approval status, email verification flag, and role-specific links.
  - `/operator` — loads operator application status; pending/rejected operators see status but no restricted features; approved operators verify access via `/api/v1/operator/dashboard`.
  - `/admin` — admin-only approval workflow listing operators by status (`pending`/`approved`/`rejected`/`all`) with Approve/Reject actions calling the admin API.
- Updated root layout metadata to CareSync and added `SiteHeader`; preserved existing Next.js auto-managed blocks in `AGENTS.md` and the user's `src/app/page.tsx` change.

### Changed / created files (Phase 3)
- `package.json`, `package-lock.json`
- `src/lib/auth-client.ts` (rewritten), `src/lib/api.ts` (new), `src/types/auth.ts` (new)
- Deleted: `src/lib/auth.ts`, `src/app/api/auth/[...all]/route.ts`
- `src/components/auth/login-form.tsx`, `src/components/auth/register-form.tsx`
- `src/components/layout/site-header.tsx`
- `src/components/ui/input.tsx`, `label.tsx`, `card.tsx`, `badge.tsx`
- `src/app/layout.tsx`
- `src/app/(auth)/layout.tsx`, `login/page.tsx`, `register/page.tsx`
- `src/app/(protected)/layout.tsx`, `dashboard/page.tsx`, `operator/page.tsx`, `admin/page.tsx`
- `AGENTS.md`, `PROGRESS.md`

## Verification results

- `npm run lint` — passed (0 errors, 0 warnings).
- `npx tsc --noEmit` — passed.
- `npm run build` — passed; routes generated: `/`, `/login`, `/register`, `/dashboard`, `/operator`, `/admin`.
- Local dev server on `http://localhost:3000` — `GET /`, `/login`, `/register`, `/dashboard`, `/operator`, `/admin` all returned `200`.
- Backend auth integration verified against running Express server (`http://localhost:5000`, `database: connected`):
  - Email/password patient signup/login, Doctor/Clinic signup, JWT issuance via `/api/auth/token`, Bearer-protected `/api/v1/auth/me`, role restrictions, admin approval/rejection, pending/approved/rejected operator access, logout session/JWT invalidation, CORS preflight, and Google provider configuration flag (all backend suites passed: 22 + 11 checks).
  - CORS allows `http://localhost:3000` with credentials and authorization header; disallowed origins return `403`.
- Client env verified to contain only `NEXT_PUBLIC_API_URL` (no secrets).

## Pending tasks

- Await approval for Phase 4 (business feature modules) — booking, doctors, departments/clinics, slots, appointments, prescriptions, payments, reviews, analytics, AI assistant. Do not start automatically.
- Configure real Google OAuth credentials on the server and test the browser Google consent/callback flow end-to-end; register callback URL `http://localhost:5000/api/auth/callback/google` in Google Cloud Console for local dev.
- Install Motion and build full design system/layout polish in a later phase.
- Add environment validation and error/loading refinements, plus production deployment config for Vercel (`NEXT_PUBLIC_API_URL` pointing to Render API URL).
- No test framework configured yet.

## Known issues

- Google login button is disabled locally because the server reports Google OAuth is not configured (`GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET` unset); full Google round-trip needs real credentials.
- Protected pages are guarded client-side for UX; Express JWT/RBAC checks remain the security boundary. Do not rely on the Next.js layout guard alone for authorization.
- Access tokens are short-lived (15 minutes) and cached in memory; on page reload the client re-fetches `/api/auth/token` using the HttpOnly session cookie. If the session is signed out or expired, the token endpoint returns `401` and the user is redirected by the protected layout.
- `src/app/page.tsx` is still the user's uncommitted "home" placeholder (preserved intentionally); navigation is available via the shared header.
- `README.md` is still default create-next-app boilerplate; treat config/scripts/code as source of truth.
- Uncommitted work exists in the working tree; do not discard blindly or commit without approval.

## Important architectural decisions

- Client and server stay completely separate repositories; no monorepo.
- Express backend owns authentication (Better Auth + MongoDB + JWT plugin); the Next.js client contains no auth server code and no database access.
- Client uses a single Better Auth client SDK instance configured with `NEXT_PUBLIC_API_URL`; auth endpoints live at `${NEXT_PUBLIC_API_URL}/api/auth/*`.
- Session cookie is HttpOnly and managed by Better Auth on the API domain; the client requests a short-lived JWT from `/api/auth/token` and sends it as `Authorization: Bearer <jwt>` to `/api/v1/*`.
- Client never stores JWTs in localStorage; token cache is in memory and refreshed on demand/401.
- Registration exposes only Patient and Doctor/Clinic options; the server assigns `user` or `operator` (pending approval) and rejects public admin signup.
- Role-aware navigation/pages: `/dashboard` for all authenticated users, `/operator` for operators, `/admin` for admins.
- Use Next.js App Router with Tailwind CSS v4 + shadcn (`base-nova`, `@base-ui/react`, `cn` package), Lucide, and Motion (to be installed).
- Payments: Stripe Checkout + backend-verified webhooks only; never SSLCommerz; never trust client payment success.
- AI calls go through backend only; API keys never exposed to client.
- Deployment: Vercel for client, Render for server, MongoDB Atlas for database.
- Env vars: only `NEXT_PUBLIC_API_URL` in client `.env` (no secrets). Server secrets stay in `../care-sync-server/.env`. Never print or commit secret values.

## Next recommended task

Wait for approval to begin Phase 4. On approval, implement client-side business features against the established API contract using `apiFetch` (Bearer JWT), starting with doctor/department/clinic discovery and appointment booking UI once the corresponding backend modules are approved and implemented.

## Development notes for another AI coding agent

- Work only inside `care-sync-client`; the server lives in `../care-sync-server`.
- Read `AGENTS.md` first; preserve its Next.js auto-managed blocks.
- Scripts: `npm run dev`, `npm run build`, `npm run start`, `npm run lint`, `npx tsc --noEmit` (no tests or lint:fix).
- Check `git status` before editing; there may be uncommitted user changes. No commits unless explicitly asked.
- Never expose `.env` contents or secrets.
- Do not re-add Next.js auth routes or server-side Better Auth config; authentication belongs to the Express server.
- Use `apiFetch` from `src/lib/api.ts` for protected API calls; do not store tokens in localStorage.
- Follow the modular backend API contract; avoid client-side direct MongoDB access.
- Update this file as phases complete; do not overwrite history blindly.
