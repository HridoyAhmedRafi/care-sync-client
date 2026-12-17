# CareSync Client — Progress

## Project overview

Next.js client for CareSync, a healthcare appointment booking and telehealth platform. Separate repository from the Express API server (`../care-sync-server`); never create a monorepo or nest one repo inside the other. Stack: Next.js 16.5.3 (App Router), React 19.3.1, TypeScript, Tailwind CSS v4 (through the `@tailwindcss/turbopack` loader in `next.config.ts`), shadcn/ui `base-nova` style using `@base-ui/react` primitives, Lucide React, Better Auth client SDK (auth is owned by the Express backend). Motion/Framer Motion is planned but not installed yet.

## Current development phase

Phase 4 — Client Foundation & Custom UI Design (complete; awaiting approval before Phase 5).

Repository state: CareSync client now has a custom brand design system, branded UI primitives, responsive app shell (header + footer), redesigned split-screen login, redesigned signup with account-type selection and optional profile image URL, polished landing page, and redesigned protected dashboards. Authentication and API integration remain unchanged and working against the Express backend. No Phase 5+ business features (doctor search/catalog, booking, payments, AI assistant) implemented yet.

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

### Phase 4 — Client Foundation & Custom UI Design
- **Design system & brand theme**:
  - Rewrote `src/app/globals.css` with custom CareSync OKLCH tokens (teal/ink/mint/coral healthcare palette), brand tokens, success/warning/info states, radius `0.875rem`, custom shadows, keyframe animations (`fade-up`, `fade-in`, `scale-in`, `float`, `float-slow`, `pulse-ring`, `shimmer`, `draw`), utility classes (`bg-grid-soft`, `bg-dots-soft`, `text-gradient-brand`, `glass-panel`), base typography, scrollbar/selection styling, and reduced-motion support.
  - Updated `src/app/layout.tsx` with Plus Jakarta Sans (UI/headings), Instrument Serif (display accents), and JetBrains Mono via `next/font/google`; CareSync metadata title template; viewport theme color; Sonner `Toaster`; `data-scroll-behavior="smooth"` on `<html>`; global `SiteHeader` and `SiteFooter`.
  - Restyled core shadcn primitives: `button` (gradient primary, rounded-xl, additional sizes/variants), `input` (rounded-xl focus ring), `label`, `card` (rounded-2xl soft shadow), `badge` (soft default + brand/success/warning/info variants).
- **Branded UI primitives & feedback components**:
  - Added shadcn components (`dialog`, `dropdown-menu`, `table`, `skeleton`, `sonner`, `alert`, `separator`, `avatar`) with CareSync styling; `alert` gained `success`/`warning`/`info` variants; `sonner` configured without `next-themes` (added `sonner` dependency).
  - Created `src/components/brand/logo.tsx` (`Logo`, `LogoMark` with heartbeat mark and gradient tile).
  - Created shared components in `src/components/shared/`: `status-badge.tsx` (`ApprovalStatusBadge`, `RoleBadge`), `page-header.tsx`, `empty-state.tsx`, `error-state.tsx`, `loading-state.tsx` (`Spinner`, `LoadingState`, `FullPageLoader`), `text-field.tsx` (label + icon input + error/hint + accessible `aria-invalid`/`aria-describedby`), `password-field.tsx` (visibility toggle), `confirm-dialog.tsx` (accessible confirmation dialog with loading state).
- **App shell**:
  - Redesigned `src/components/layout/site-header.tsx`: sticky translucent header, CareSync logo, public marketing nav for guests, role-aware Dashboard/Operator/Admin nav for authenticated users, avatar + account dropdown menu, pending-approval badge for pending operators, mobile menu, and secure sign-out (clears in-memory token, toast, redirect to `/`).
  - Added `src/components/layout/site-footer.tsx` with brand summary, security note, platform links, account links, and dynamic year.
- **Login redesign**:
  - Added `src/components/auth/auth-shell.tsx` (split-screen brand panel with gradient artwork, care-journey card, highlights, mobile brand header, `AuthCard`, `AuthDivider`) and `src/components/auth/google-icon.tsx`.
  - Rewrote `src/components/auth/login-form.tsx`: icon inputs, password visibility toggle, inline validation, Alert + toast errors, loading states, preserved Google OAuth button with server `fetchAuthProviders()` enablement check, and redirect to `/dashboard`. Updated `src/app/(auth)/layout.tsx` and login page metadata.
- **Signup redesign**:
  - Rewrote `src/components/auth/register-form.tsx`: Patient vs Doctor/Clinic selection cards with icons and approval notice, full name/email/password fields, password strength meter, optional **profile image URL** field with live avatar preview and URL validation, loading states, inline + toast errors, and preserved backend signup (`accountType` only; server assigns `role`/`approvalStatus`).
  - Profile image URL is passed as Better Auth `image` on signup (`src/components/auth/register-form.tsx`); verified the server stores and returns it.
  - Added attractive success screen after signup: patient success with CTA to `/dashboard`; Doctor/Clinic success with **pending approval** badge, review timeline, and CTA to `/operator` or `/dashboard`.
  - Updated register page metadata.
- **Protected pages & landing polish**:
  - Restyled `src/app/(protected)/layout.tsx` (session guard preserved; branded background + centered container + `FullPageLoader`).
  - Restyled `/dashboard`: branded profile hero with avatar/role/approval badges, account details card, skeleton loading, `ErrorState` with retry, role-specific alerts and CTAs; API calls unchanged.
  - Restyled `/operator`: status hero (pending/approved/rejected tones), 3-step progress cards, applicant details, next-steps card, loading/error states with retry; API calls unchanged.
  - Restyled `/admin`: summary/filter cards with counts, responsive desktop table + mobile cards, `ApprovalStatusBadge`, skeleton loading, `EmptyState`, `ErrorState`, and replaced native confirm with accessible `ConfirmDialog` + toast feedback; API calls unchanged.
  - Replaced `src/app/page.tsx` placeholder with a polished CareSync landing page (hero with floating care UI mockups, trust strip, features, 3-step how-it-works, Doctor/Clinic CTA section, final CTA) using realistic healthcare content and no Phase 5 business features.
  - Replaced all native `alert()`/`confirm()`/`prompt()` usage with toasts and dialogs.
- **Commits (Phase 4)**:
  - `20e44e7` — `feat: add CareSync design system and brand theme`
  - `a81fd70` — `feat: build branded UI primitives and feedback components`
  - `85f8fac` — `feat: redesign app shell with responsive header and footer`
  - `5e4ca73` — `feat: redesign login page with split-screen brand layout`
  - `dfe8932` — `feat: redesign signup page with account types and profile image`
  - `199f578` — `feat: polish protected dashboards and landing page`
  - (docs commit for this `PROGRESS.md` update)

### Changed / created files (Phase 4)
- `package.json`, `package-lock.json` (added `sonner`; installed shadcn components)
- `src/app/globals.css` (rewritten)
- `src/app/layout.tsx`, `src/app/page.tsx`
- `src/app/(auth)/layout.tsx`, `src/app/(auth)/login/page.tsx`, `src/app/(auth)/register/page.tsx`
- `src/app/(protected)/layout.tsx`, `src/app/(protected)/dashboard/page.tsx`, `src/app/(protected)/operator/page.tsx`, `src/app/(protected)/admin/page.tsx`
- `src/components/ui/`: `alert.tsx`, `avatar.tsx`, `badge.tsx`, `button.tsx`, `card.tsx`, `dialog.tsx`, `dropdown-menu.tsx`, `input.tsx`, `label.tsx`, `separator.tsx`, `skeleton.tsx`, `sonner.tsx`, `table.tsx` (new/updated)
- `src/components/brand/logo.tsx` (new)
- `src/components/shared/`: `confirm-dialog.tsx`, `empty-state.tsx`, `error-state.tsx`, `loading-state.tsx`, `page-header.tsx`, `password-field.tsx`, `status-badge.tsx`, `text-field.tsx` (new)
- `src/components/layout/site-header.tsx` (rewritten), `src/components/layout/site-footer.tsx` (new)
- `src/components/auth/auth-shell.tsx` (new), `src/components/auth/google-icon.tsx` (new), `src/components/auth/login-form.tsx` (rewritten), `src/components/auth/register-form.tsx` (rewritten)
- `PROGRESS.md`

## Verification results

### Phase 4
- `npm run lint` — passed (0 errors, 0 warnings) after each milestone.
- `npx tsc --noEmit` — passed after each milestone.
- `npm run build` — passed; routes generated: `/`, `/login`, `/register`, `/dashboard`, `/operator`, `/admin`.
- Local dev server on `http://localhost:3000` — `GET /`, `/login`, `/register`, `/dashboard`, `/operator`, `/admin` all returned `200` with expected content.
- Backend integration smoke test against running Express server (`http://localhost:5000`, `database: connected`): 19/19 checks passed — patient signup with profile image (server forces `role=user`, `approvalStatus=approved`, ignores client `role=admin`), doctor signup with image (server forces `role=operator`, `approvalStatus=pending`), invalid `accountType=admin` rejected (400), JWT issuance via `/api/auth/token`, `/api/v1/auth/me` with Bearer JWT, patient denied admin route (403), pending doctor can view `/operator/application` but denied `/operator/dashboard` (403), email/password login, wrong password rejected (401), sign out invalidates session/token, providers endpoint reachable from client origin (`google=false`).
- Test data created by the smoke test (`phase4.*` users/accounts/sessions) was deleted from MongoDB; only pre-existing accounts remain. Client dev server left running on port 3000; server on port 5000.
- Client env still contains only `NEXT_PUBLIC_API_URL` (no secrets).

### Phase 3 (historical)
- `npm run lint` — passed (0 errors, 0 warnings).
- `npx tsc --noEmit` — passed.
- `npm run build` — passed; routes generated: `/`, `/login`, `/register`, `/dashboard`, `/operator`, `/admin`.
- Local dev server on `http://localhost:3000` — `GET /`, `/login`, `/register`, `/dashboard`, `/operator`, `/admin` all returned `200`.
- Backend auth integration verified against running Express server (`http://localhost:5000`, `database: connected`):
  - Email/password patient signup/login, Doctor/Clinic signup, JWT issuance via `/api/auth/token`, Bearer-protected `/api/v1/auth/me`, role restrictions, admin approval/rejection, pending/approved/rejected operator access, logout session/JWT invalidation, CORS preflight, and Google provider configuration flag (all backend suites passed: 22 + 11 checks).
  - CORS allows `http://localhost:3000` with credentials and authorization header; disallowed origins return `403`.
- Client env verified to contain only `NEXT_PUBLIC_API_URL` (no secrets).

## Pending tasks

- Await approval for Phase 5 (business feature modules) — doctor search/catalog, departments/clinics, slots, appointments, prescriptions, payments, reviews, analytics, AI assistant. Do not start automatically.
- Configure real Google OAuth credentials on the server and test the browser Google consent/callback flow end-to-end; register callback URL `http://localhost:5000/api/auth/callback/google` in Google Cloud Console for local dev.
- Motion/Framer Motion is still not installed; Phase 4 animations use lightweight CSS keyframes/utilities. Add Motion only if a later phase needs advanced orchestration.
- Add automated tests (no test framework configured yet) and production deployment config for Vercel (`NEXT_PUBLIC_API_URL` pointing to Render API URL).

## Known issues

- Google login/signup buttons are disabled locally because the server reports Google OAuth is not configured (`GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET` unset); full Google round-trip needs real credentials.
- Protected pages are guarded client-side for UX; Express JWT/RBAC checks remain the security boundary. Do not rely on the Next.js layout guard alone for authorization.
- Access tokens are short-lived (15 minutes) and cached in memory; on page reload the client re-fetches `/api/auth/token` using the HttpOnly session cookie. If the session is signed out or expired, the token endpoint returns `401` and the user is redirected by the protected layout.
- Profile image URL is validated as an `http(s)` URL on the client and stored as Better Auth `image`; remote hosts are not proxied or uploaded. Broken external image URLs fall back to initials in avatars.
- A browser-extension-injected attribute (`cz-shortcut-listen`) can produce a dev-only hydration warning; this is environmental, not application code.
- `README.md` is still default create-next-app boilerplate; treat config/scripts/code as source of truth.
- No automated test suite exists yet; verification is lint + typecheck + build + runtime smoke checks.

## Important architectural decisions

- Client and server stay completely separate repositories; no monorepo.
- Express backend owns authentication (Better Auth + MongoDB + JWT plugin); the Next.js client contains no auth server code and no database access.
- Client uses a single Better Auth client SDK instance configured with `NEXT_PUBLIC_API_URL`; auth endpoints live at `${NEXT_PUBLIC_API_URL}/api/auth/*`.
- Session cookie is HttpOnly and managed by Better Auth on the API domain; the client requests a short-lived JWT from `/api/auth/token` and sends it as `Authorization: Bearer <jwt>` to `/api/v1/*`.
- Client never stores JWTs in localStorage; token cache is in memory and refreshed on demand/401.
- Registration exposes only Patient and Doctor/Clinic options; the server assigns `user` or `operator` (pending approval) and rejects public admin signup.
- Role-aware navigation/pages: `/dashboard` for all authenticated users, `/operator` for operators, `/admin` for admins.
- Phase 4 brand system: teal/ink/mint/coral OKLCH palette, warm mint-ivory background, Plus Jakarta Sans + Instrument Serif + JetBrains Mono, radius `0.875rem`, custom shadows/animations/utilities in `src/app/globals.css`; custom brand/shared components live in `src/components/brand/` and `src/components/shared/`, shadcn primitives stay in `src/components/ui/`.
- Signup sends only `accountType` (`patient` | `doctor`) plus optional `image` profile URL; never sends `role`/`approvalStatus`. Server assigns `user`/`operator` and pending approval.
- Base UI `Button` used with `render={<Link />}` must pass `nativeButton={false}` to avoid runtime warnings.
- No native `alert()`/`confirm()`/`prompt()`: use Sonner toasts and `ConfirmDialog`/`Dialog`.
- Use Next.js App Router with Tailwind CSS v4 + shadcn (`base-nova`, `@base-ui/react`, `cn` package), Lucide, and CSS animations (Motion not installed yet).
- Payments: Stripe Checkout + backend-verified webhooks only; never SSLCommerz; never trust client payment success.
- AI calls go through backend only; API keys never exposed to client.
- Deployment: Vercel for client, Render for server, MongoDB Atlas for database.
- Env vars: only `NEXT_PUBLIC_API_URL` in client `.env` (no secrets). Server secrets stay in `../care-sync-server/.env`. Never print or commit secret values.

## Next recommended task

Wait for approval to begin Phase 5. On approval, implement client-side business features against the established API contract using `apiFetch` (Bearer JWT), starting with doctor/department/clinic discovery and appointment booking UI once the corresponding backend modules are approved and implemented. Do not add Phase 5 features before approval.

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
- Keep commits milestone-based with conventional messages; never commit `.env`, secrets, or unrelated changes; inspect `git status`/staged diff before committing; do not push unless explicitly instructed.
