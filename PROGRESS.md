# CareSync Client — Progress

## Project overview

Next.js client for CareSync, a healthcare appointment booking and telehealth platform. Separate repository from the Express API server (`../care-sync-server`); never create a monorepo or nest one repo inside the other. Stack: Next.js 16.5.3 (App Router), React 19.3.1, TypeScript, Tailwind CSS v4 (through `@tailwindcss/postcss` in `postcss.config.mjs`), shadcn/ui `base-nova` style using `@base-ui/react` primitives, Lucide React, Better Auth client SDK (auth is owned by the Express backend). Motion/Framer Motion is planned but not installed yet.

## Current development phase

Phase 11 — Milestone 5 (Security Hardening & Final QA) is complete. The current checkout contains no GitHub Actions workflows; no CI changes were made as part of this milestone.

Repository state: CareSync client includes the custom brand design system, authentication integration (email/password + Google OAuth), full Phase 5 catalog/discovery experience, a shared role-aware dashboard layout with desktop sidebar, topbar account menu and responsive mobile/tablet drawer, the global file-based image upload system, the Phase 6 booking experience, Phase 7 payment UI, Phase 8 prescriptions & reviews, Phase 9 operator/admin analytics, and Phase 10: the patient-only `/ai-health-assistant` chat experience backed by the Express `POST /api/v1/ai/health-assistant` endpoint (Gemini server-side only, cautious general guidance, deterministic emergency alert, error/retry, suggested questions, real DB-backed department/doctor recommendation cards, plain-text rendering and no conversation persistence). Two pre-Phase 10 corrections remain intact: the operator appointment detail dialog shows informational payment status/amount/currency from stored appointment state, and the public navbar exposes Home, Find Specialists, Clinics & Departments, How It Works, and AI Health Assistant (Why CareSync remains available as a homepage section and footer link). The Tailwind v4 PostCSS pipeline fix is complete and unchanged.

Dedicated User Management: the existing `AdminUsers` role-management component is now mounted at `/admin/users` instead of only an Admin console tab. The Admin sidebar links directly to it, and legacy `/admin?tab=users` visits redirect to the dedicated route. The existing search, role filter, account status, confirmation dialog, refresh, and toast behavior is reused.

### Dark mode infrastructure — Phase 1
- Added a shared Light/Dark/System theme context using native `localStorage` and `matchMedia`; no additional dependency was needed. Explicit choices persist under `caresync-theme`, cross-tab storage updates are observed, and System follows live operating-system changes.
- Added a synchronous root-layout theme bootstrap script to set the existing `.dark` class before first paint. The client provider reconciles the preference before paint and the root suppresses only the expected class hydration difference. CSS `color-scheme` tracks the active palette for native browser controls.
- Added the same accessible three-option theme selector to the public SiteHeader and protected DashboardShell header. Both use the shared provider; the public selector is available at mobile widths.
- Sonner now receives the resolved active theme instead of being forced to Light. Existing shared dialogs, popovers, inputs, selects, textareas, cards, buttons, tables, and navigation already use the app's theme tokens and required no visual redesign in this infrastructure phase.
- Browser smoke checks on the production build verified Dark selection, saved preference after reload, System responding to emulated OS Dark/Light changes, and mobile selection/persistence across navigation at 390px; the selector was visible at desktop width as well. No theme-related hydration warning or Base UI runtime error remained after correcting the selector's menu group label.
- `npm run lint`, `npx tsc --noEmit`, `npm run build`, and `git diff --check` — passed.
- The signed-in DashboardShell toggle was not exercised interactively because no authorized test session was available; it uses the same selector/provider as the browser-tested public header. No toast notification was emitted during the smoke test, though Sonner is bound to the resolved theme. Local API CORS/network errors appeared in the browser because the configured API was unavailable to the test origin; these were unrelated to theme switching.
- Phase 1 infrastructure remains the shared foundation for the website-wide styling work below; no second theme state or provider was introduced.

### Website-wide theme styling — Phase 2
- Audited all 24 App Router `page.tsx` route templates and 78 component TSX files. This included public/auth, Patient, Operator, Admin, profile, AI assistant, analytics, forms, dialogs, loading/error/empty states, and shared UI.
- Corrected dark-mode contrast in the global error fallback, shared brand-gradient surfaces, bright teal/mint foregrounds, gradient icons/badges/spinners, and warning/success text. Updated the existing dark `--brand-mint` token centrally. Preserved intentional brand colors and white-on-dark panel content; no business logic or route behavior changed.
- Kept the Phase 1 provider, early theme bootstrap, storage key, System preference support, header selectors, and Sonner theme binding. No dependency was added.
- Browser verification on the production build visited all 24 route templates (using representative IDs for dynamic routes) plus an invalid route in both Light and Dark at desktop width, and repeated the route sweep at 390px. No horizontal overflow was found; protected-route data views could not be visually verified with authorized role sessions.
- Interactive checks confirmed immediate Light/Dark switching, explicit preference persistence after reload and navigation, and System mode following emulated OS Light/Dark changes. Public login and doctor-directory error states were visually checked in both themes. The global error fallback was source-audited but not deliberately triggered; dashboard-header interaction and toast rendering were not exercised.
- `npm run lint`, `npx tsc --noEmit`, `npm run build`, and `git diff --check` — passed. No automated test script is configured.
- The browser could not reach the configured local API from `127.0.0.1:3100` (`localhost:5000` CORS/network failures). Consequently, live-data content, signed-in dashboard charts, role-specific pages, and toast display remain unverified; the public directory showed its expected retryable network error state. No changes were made to API configuration or environment files.
- Phase 2 styling is complete. No commit, push, or deployment was performed.

### Profile identity synchronization
- Root cause: Profile Management saved through the `/auth/me` API and updated only its own local state. The public header, DashboardShell, protected layout, and other identity displays read Better Auth's shared `useSession()` state, which remained stale.
- After the existing profile PATCH succeeds, Profile Management now calls the shared Better Auth session hook's `refetch` with `disableCookieCache: true`. This reloads the updated user from the server into Better Auth's shared session store, synchronizing name and image across subscribers for Patient, Operator, and Admin without reloading or changing authentication.
- The profile form still updates its local state from the mutation response, keeps email read-only, and shows the success toast only after the save and session refresh complete. No backend, validation, authorization, role, or approval fields were changed.
- `npm run lint`, `npx tsc --noEmit`, `npm run build`, and `git diff --check` — passed. No automated test script is configured.
- Live save, navigation, reload, and per-role browser checks were not available: no authorized Patient, Operator, or Admin test sessions were provided. The API port is reachable, but no profile mutation was attempted without an authorized fixture.

### Public navbar and homepage mobile layout
- Navbar root cause: desktop navigation flex items were allowed to shrink and wrap; the logged-out action group takes more width than a signed-in account menu. Added `shrink-0 whitespace-nowrap` to the desktop navigation links and Clinics & Departments trigger. The mobile menu remains unchanged.
- Removed “Why CareSync” from the shared public navigation links, removing it from logged-in, logged-out, and mobile menus while preserving the homepage `#why` section and its content. Verified logged-out desktop/mobile and a mocked signed-in Operator desktop menu; other links remain present and desktop labels stay on one line at 1440px and 1906px.
- Homepage root cause: the single-column grid after “How It Works” used an implicit auto track whose min-content width exceeded the panel's inner width on narrow screens; the panel's existing clipping hid the excess. Added an explicit `grid-cols-1` minmax track below the existing `lg` two-column layout.
- Browser-tested logged-out and mocked signed-in (pending Operator) desktop headers at 1440px and 1906px; every desktop label stayed on one line. Opened the mobile menu at 375px, 390px, 430px, 768px and 1024px. Checked the following homepage section at 375px, 390px, 430px, 768px, 1024px, 1440px and 1906px; no unintended horizontal scrolling or clipped grid content was detected. Light and Dark were visually checked at 375px and layout-fit checked at 375px, 390px and 430px in both themes.
- `npm run lint`, `npx tsc --noEmit`, `npm run build`, and `git diff --check` — passed. No dependency, auth behavior, API, or business logic changed.
- The signed-in navbar was exercised with a mocked Better Auth session for visual verification, not real Patient/Operator/Admin accounts. No physical-device testing was performed.

### Website-wide mobile responsiveness audit
- Audited all 24 App Router page templates and 78 component TSX files, including public/auth routes, Patient, Operator and Admin pages, shared navigation, forms, charts, loading/error/empty states, tables and dialogs. Reviewed responsive grid/flex sizing, fixed/minimum widths, overflow containers and shrink behavior.
- Confirmed and fixed a shared `PageHeader` action group that used `shrink-0`, causing horizontal overflow on `/appointments` at 768px and 1024px. The title and action groups now shrink and wrap within the available width.
- Fixed intrinsic-width loading layouts: Operator appointment, prescription and slot table skeletons now scroll within their own bounded containers; Admin appointment, review and transaction skeletons follow the same pattern. Provider-review and department skeleton cards now use constrained grid tracks and shrinkable contents. No page-wide overflow hiding was introduced.
- Browser-tested all 24 unique route templates (26 visits to also exercise shared profile routes by role) at 320, 360, 375, 390, 430, 768, 1024 and 1440px. The final sweep found no document horizontal overflow or route redirects. All seven Admin tabs were additionally checked at 320, 360, 390, 768, 1024 and 1440px. The mobile dashboard drawer was checked at 320–768px; its panel stayed within the viewport. The public mobile menu was checked at 320px.
- Light, Dark and System switching were exercised in the browser; explicit Dark persisted through navigation, and System followed emulated OS Dark/Light changes. Responsive layout checks covered both public and protected shells. No physical-device testing was performed.
- Protected routes were rendered with safe role-session fixtures, but API-backed requests returned 401. Thus populated dashboards, real records, data-dependent dialogs, and workflows using authorized Patient/Operator/Admin accounts could not be verified. No production data was modified.
- `npm run lint`, `npx tsc --noEmit`, `npm run build`, and `git diff --check` — passed. No automated test script is configured.
- No remaining document overflow was found in the tested route/viewport matrix. Data tables intentionally retain their local horizontal scrolling where needed. No dependencies, authentication, business logic, API, or backend code changed.

### Role-based dashboard overviews and profile management
- Replaced the account-focused shared dashboard landing content with role-specific Patient, Doctor/Operator, and Admin overviews. Patient totals/status breakdown use the authenticated patient's appointment-list pagination totals; upcoming visits, recent prescriptions, and recent transactions come from the existing patient-scoped APIs. Operator metrics, status distribution, and appointment trend reuse the existing practice analytics API, with today's and upcoming queue entries from the operator appointment API. Admin system/provider snapshots, appointment trend/status, and revenue use the existing admin analytics and revenue APIs.
- Reused the Analytics `MetricCard`, `StatusDonut`, and `TrendBarChart`, plus existing page headers, cards, badges, skeletons, and retryable error states. No fabricated chart data, new analytics endpoint, or administrator personal details are shown.
- Added the shared `/profile` page and Profile Management navigation item for all three roles. Users can update their own name and profile image using the existing image upload integration; email, role, account type, email-verification, and operator approval information are read-only. Phone/address are not offered because they are not supported personal fields in the current account model. Operator professional profile editing remains on the existing Provider Profile page.
- `npm run lint` — passed; `npx tsc --noEmit` — passed; `npm run build` — passed and includes `/profile`.
- No client automated or signed-in browser test suite is configured; dashboard/profile API behavior was not exercised with live patient, operator, or admin accounts.

### Dashboard appointment status card layout
- Fixed the shared status-chart legend sizing so the donut and legend fit within narrow cards. Legend/grid items can shrink, long status labels wrap, and count/percentage values remain non-wrapping and right-aligned.
- The shared `StatusDonut` is used by Patient, Operator, and Admin overviews; no statistics or calculations changed.
- Lint, TypeScript, and production build checks passed. A browser viewport fixture using the built CSS and shared component layout passed at 390, 768, 1024, and 1440 px; all legend rows stayed within the card and page width.
- The signed-in dashboard could not be exercised against the local API because its session endpoint was unavailable; no browser test suite is configured.

### Phase 11 — Milestone 1: Documentation & Environment Setup
- Replaced the create-next-app README with CareSync client features, architecture, setup steps, scripts, and the actual client environment variable.
- Added `.env.example` with only the public local API URL; no server credentials or client-side secrets.
- Verified the documented npm scripts against `package.json`; there is no configured client test script.
- Milestone 1 is complete. Await approval before Milestone 2.

### Phase 11 — Milestone 3: Client Deployment Configuration Preparation
- Reviewed the Next.js App Router, package scripts, Tailwind/PostCSS pipeline, API base URL, Better Auth redirects, image uploads, and route-level fallbacks for Vercel compatibility.
- Documented Vercel project settings, build command, production `NEXT_PUBLIC_API_URL`, CORS/OAuth setup, and manual deployment steps; no `vercel.json` is needed.
- Identified the image upload size mismatch later resolved in Milestone 5: the client accepts files up to 5 MiB, while the API JSON body limit was 1 MiB.
- `npm run lint` — passed in an isolated copy without environment files.
- `npx --no-install tsc --noEmit` — passed in the isolated copy after Next generated route types.
- `npm run build` — passed with the existing webpack script in the isolated copy; no `.env` or `.env.local` was included.
- Production CSS check — passed; two non-empty CSS files were emitted (137,794 bytes total).
- `git diff --check` — passed. No Vercel project was created and no deployment was performed.
- Milestone 3 verification is complete.

### Phase 11 — Milestone 5: Security Hardening & Final QA
- Reviewed client auth/session redirects, safe OAuth return paths, API token handling, route fallbacks, and server-side authorization boundaries. The security review reported no verified vulnerabilities.
- Updated the client README to describe the server's corrected image upload limits.
- Browser smoke checks: `/login`, `/register`, `/doctors`, and `/departments` returned HTTP 200; an invalid route returned the branded 404 with HTTP 404. Unauthenticated visits to protected dashboards, appointments, prescriptions, operator, admin, and payment routes redirected to `/login`.
- Responsive smoke at a 390 px viewport found no horizontal overflow on the homepage and showed the mobile navigation control.
- `npm run lint` — passed; `npx --no-install tsc --noEmit` — passed.
- `npm run build` — passed in a tracked-files-only isolated copy without local environment files. The temporary build directory was removed.
- No client test script or browser test suite is configured. Patient/operator/admin signed-in workflows, OAuth consent, payment completion, expired-session behavior, and network-disconnection recovery were not re-exercised because no authorized test account/session or isolated test data was provided.
- No client application source changes were needed. No deployment was performed.

### Dashboard role route protection
- The protected layout now validates the Better Auth session role before rendering Dashboard content. `/dashboard` and `/profile` remain shared; patient appointment/payment/prescription routes, `/operator/*`, and `/admin` are restricted to their respective roles.
- Authenticated users sent to another role's route are redirected to their own Dashboard landing page. Missing or unknown roles are redirected to Login. Pending Operators retain access to `/operator` and its existing application-status guidance.
- Backend authorization and public routes, including the AI Health Assistant page and its server-side patient-only API gate, are unchanged. No Next.js Proxy was added.
- `npm run lint`, `npx tsc --noEmit`, `npm run build`, and `git diff --check` — passed. No client test script or browser test suite is configured; the signed-in role matrix could not be exercised without authorized test sessions.

### Vercel API integration verification
- Confirmed the production client setting is the public API origin `https://care-sync-server-iota.vercel.app`; server CORS and Better Auth trusted origins use `CLIENT_URL`.
- Live production checks completed during the server deployment correction: the client origin received the expected CORS response on API GET and OPTIONS requests, and Better Auth's session endpoint returned a credentialed response. No client source changes or dashboard changes were made.

### Patient appointment cancellation correction
- The patient appointment list and detail dialog show the Cancel action only for `pending` appointments with server-provided `canCancel: true`; every other status hides the action.
- `npm run lint` — passed; `npx tsc --noEmit` — passed; `npm run build` — passed.
- No client test or browser-test suite is configured.

### Patient payment history page
- Added the patient-only dashboard navigation item and `/payment-history` route, reusing the existing authenticated `fetchMyTransactions` API integration, payment status filtering, server pagination, status badges, amount/date formatting, and receipt downloads.
- Moved the history loading, empty, error/retry, and responsive table states out of the appointments page; appointment booking, payment, and cancellation behavior remains in place.
- The existing server payment route requires an authenticated `user` role and queries transactions by the authenticated patient's ID; no API or server changes were needed.
- `npm run lint` — passed; `npx tsc --noEmit` — passed; `npm run build` — passed and includes `/payment-history`.
- Local production-server smoke check: `GET /payment-history` returned HTTP 200. No signed-in patient session was available for a live data/receipt check.
- No client automated or browser test suite is configured.

### Patient appointment ordering and compact display
- The appointments component now presents a compact table at tablet/desktop widths and compact cards on mobile. Provider, specialty, date/time, mode/fee, appointment/payment status, payment countdown, and available quick actions remain visible; the existing detail dialog retains full information and prescription/review actions.
- The patient list continues using the existing server-side scope/status filters and pagination. The server now sorts patient results by `createdAt: -1` (with `_id: -1` tie-breaking) before skip/limit and has a matching patient/creation-time index; no client-side sort or booking logic change was introduced.
- Pending-only cancellation and payment checkout actions remain available under their existing server-provided eligibility flags.
- `npm run lint`, `npx tsc --noEmit`, and `npm run build` — passed. No client automated or signed-in browser test suite is configured.
- The responsive table/card breakpoints and actions were verified by implementation and build; no signed-in appointment fixture was available for interactive viewport testing.

### Patient prescriptions compact design and ordering
- Replaced the patient prescriptions card grid with a compact table at tablet/desktop widths and compact cards on mobile. Doctor/clinic, issue date, appointment details, medicine names/count, diagnosis, and the existing View & print dialog action remain available.
- The existing patient API call, loading/empty/error states, pagination, and prescription detail dialog are unchanged.
- `npm run lint`, `npx tsc --noEmit`, and `npm run build` — passed. No client automated or signed-in browser test suite is configured.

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

### Phase 5 — Catalog & Discovery
- **Data layer & shared UI**:
  - Added `src/types/catalog.ts` (public/admin/operator provider, department, clinic, pagination, filter/sort types).
  - Added unauthenticated public fetch helper `src/lib/public-api.ts`, catalog/provider/admin API wrappers `src/lib/catalog.ts`, and formatting/label helpers `src/lib/format.ts`.
  - Added `src/components/ui/textarea.tsx` and styled native select wrapper `src/components/ui/select.tsx`; shared `select-field.tsx`, `pagination.tsx`, and `VerificationStatusBadge` in `status-badge.tsx`.
- **Public discovery pages**:
  - `/doctors` — verified doctor directory with debounced search, department/location/fee filters synced to URL query params, whitelisted sort (relevance, fee asc/desc, experience, newest), server-side pagination, responsive verified doctor cards, skeletons, empty and error+retry states.
  - `/doctors/[id]` — doctor profile with verified badge, specialty, qualifications, experience, bio, consultation fee, location/address, clinic affiliation link, consultation modes; booking CTA was disabled with a “coming in a later phase” note in Phase 5 (superseded by live booking in Phase 6); not-found state; never shows private license/documents.
  - `/clinics` and `/clinics/[id]` — verified clinic directory and details with name, image, location, description, departments and associated public doctors.
  - `/departments` — active departments browser with real backend doctor/clinic counts linking to `/doctors?department=<slug>`.
  - Added catalog components in `src/components/catalog/`: `catalog-directory.tsx`, `provider-filters.tsx`, `doctor-card.tsx`, `doctor-detail.tsx`, `clinic-card.tsx`, `clinic-detail.tsx`, `department-card.tsx`, `departments-browser.tsx`, `department-icon.tsx`, `verified-badge.tsx`.
- **Homepage**:
  - Added `src/components/home/home-discovery.tsx` fetching real `fetchFeaturedSpecialists(3)` and active `fetchDepartments()` with skeletons/empty/error+retry.
  - Updated `src/app/page.tsx`: removed invented hero mock data (fake doctor, 72 bpm, 3 specialists) and replaced with honest directory feature cards; featured specialists and active departments now come from the backend.
- **Operator provider profile**:
  - Added `/operator/profile` (`src/app/(protected)/operator/profile/page.tsx`) and `src/components/operator/provider-profile-manager.tsx`: view/create/update profile, immutable provider type after create, ordered department selection (first = primary specialty), qualifications, license number, experience, fee, location, address, consultation modes, clinic affiliation for doctors, profile image URL + ImgBB upload button when server reports uploads configured (graceful URL fallback when unconfigured), private verification document URLs textarea, status banner with rejection reason/status history, and resubmit for rejected profiles.
  - Validation mirrors server constraints; status/verification fields are never sent by the client.
  - Updated `/operator` page to link to `/operator/profile`.
- **Admin console**:
  - Refactored `/admin` into tabbed `src/components/admin/admin-console.tsx`: Provider verification, Departments, Operator accounts.
  - Extracted existing operator approvals UI to `src/components/admin/operator-approvals.tsx` preserving behavior.
  - Added `src/components/admin/provider-review.tsx`: verification queue with status filters, provider detail dialog showing professional info, license number, document links, and status history; approve, reject with required reason dialog, suspend and reactivate actions; `ConfirmDialog` + toasts; loading/empty/error states.
  - Added `src/components/admin/department-manager.tsx`: department list with active/inactive filter, create/edit dialog, duplicate validation errors, activate/deactivate, delete with ConfirmDialog (server prevents deleting referenced departments), toasts and states.
- **Navigation**:
  - Updated `src/components/layout/site-header.tsx`: public and authenticated nav include Doctors/Clinics/Departments; mobile menu includes “Explore care” links.
  - Updated `src/app/(protected)/dashboard/page.tsx` with directory/provider profile links and admin/operator copy.
- **Commits (Phase 5)** — all pushed to `origin main`:
  - `81d115a` — `feat: add catalog data layer and shared UI primitives`
  - `5e22401` — `feat: add public doctor, clinic and department discovery pages`
  - `1e39eb8` — `feat: drive homepage discovery sections from live catalog data`
  - `803d204` — `feat: add operator provider profile workspace`
  - `5e95304` — `feat: add admin provider verification and department management console`
  - `4be42ad` — `feat: link catalog discovery and provider profile across navigation`
  - (docs commit for this `PROGRESS.md` update)

### Changed / created files (Phase 5)
- `src/types/catalog.ts` (new)
- `src/lib/public-api.ts`, `src/lib/catalog.ts`, `src/lib/format.ts` (new)
- `src/components/ui/select.tsx`, `src/components/ui/textarea.tsx` (new)
- `src/components/shared/select-field.tsx`, `src/components/shared/pagination.tsx` (new), `src/components/shared/status-badge.tsx` (updated)
- `src/components/catalog/` (new): `catalog-directory.tsx`, `provider-filters.tsx`, `doctor-card.tsx`, `doctor-detail.tsx`, `clinic-card.tsx`, `clinic-detail.tsx`, `department-card.tsx`, `departments-browser.tsx`, `department-icon.tsx`, `verified-badge.tsx`
- `src/components/home/home-discovery.tsx` (new)
- `src/components/operator/provider-profile-manager.tsx` (new)
- `src/components/admin/` (new): `admin-console.tsx`, `operator-approvals.tsx`, `provider-review.tsx`, `department-manager.tsx`
- `src/app/doctors/page.tsx`, `src/app/doctors/[id]/page.tsx`, `src/app/clinics/page.tsx`, `src/app/clinics/[id]/page.tsx`, `src/app/departments/page.tsx` (new)
- `src/app/(protected)/operator/profile/page.tsx` (new)
- `src/app/page.tsx`, `src/app/(protected)/admin/page.tsx`, `src/app/(protected)/operator/page.tsx`, `src/app/(protected)/dashboard/page.tsx`, `src/components/layout/site-header.tsx` (updated)
- `PROGRESS.md`

### Dashboard Layout & ImgBB Configuration Improvements
- **Public/auth/protected chrome separation**:
  - Moved public pages (`/`, `/doctors`, `/doctors/[id]`, `/clinics`, `/clinics/[id]`, `/departments`) into `src/app/(site)/` with `src/app/(site)/layout.tsx` rendering `SiteHeader`, `<main>`, and `SiteFooter`.
  - Removed the global `SiteHeader`/`SiteFooter` from root `src/app/layout.tsx`; restored them in `src/app/(auth)/layout.tsx` so login/register keep the existing public chrome.
  - Public pages retain the normal public header/footer; protected dashboard pages no longer render the public header/footer.
- **Shared dashboard shell**:
  - Added `src/components/layout/dashboard-shell.tsx`: desktop left sidebar, sticky topbar with workspace label/page title/user account menu, main content area, and responsive mobile/tablet sidebar drawer with overlay, close button, Escape handling, body scroll lock, active-item highlighting, role badge, sign-out, and smooth CareSync-styled interactions.
  - Updated `src/app/(protected)/layout.tsx` to preserve the existing client session guard and wrap authenticated pages in `DashboardShell`.
  - Sidebar menus are role-specific and reuse only existing routes:
    - Patient (`user`): Overview (`/dashboard`), Find Doctors (`/doctors`), Find Clinics (`/clinics`), Profile & Account (`/dashboard?section=account#account-details`). “My Appointments” was omitted in this dashboard-layout task because no route existed yet; it was added in Phase 6 (`/appointments`). Profile/settings maps to the existing account details section on `/dashboard`.
    - Operator: Overview (`/dashboard`), Provider Profile (`/operator/profile`), Application / Verification Status (`/operator`), Profile Management (`/dashboard?section=account#account-details`).
    - Admin: Overview (`/dashboard`), Operator Management (`/admin?tab=operators`), Provider Verification (`/admin?tab=providers`), Department Management (`/admin?tab=departments`).
  - Updated `AdminConsole` to derive the active tab from the `?tab=` query param and update it via `router.replace(..., { scroll: false })`, keeping admin tabs and sidebar active state in sync; wrapped `/admin` page in Suspense for `useSearchParams`.
  - Added `#account-details` anchor to the dashboard account details card and `drawer-in` keyframe/animation token in `src/app/globals.css`.
  - Updated `SiteHeader`: removed role-specific Operator/Admin/Dashboard links from the public navbar; authenticated users get a single “Open dashboard” action in the account dropdown/mobile menu while public directory links remain available.
- **ImgBB configuration verification**:
  - Server `.env.example` already documents `IMGBB_API_KEY`; server env validation, upload route and `GET /api/v1/uploads/status` implementation were left unchanged.
  - Local server `.env` contains a non-empty `IMGBB_API_KEY` (value never printed or committed). After restarting the local dev server to reload `.env`, `GET /api/v1/uploads/status` returned `200` with `{ configured: true }` for an authenticated user and `401` unauthenticated.
  - Existing URL-input fallback in the operator profile form remains unchanged for unconfigured servers; upload UI behavior is untouched.

### Changed / created files (Dashboard Layout & ImgBB Configuration)
- `src/app/layout.tsx`
- `src/app/(site)/layout.tsx` (new)
- Moved into `src/app/(site)/`: `page.tsx`, `doctors/page.tsx`, `doctors/[id]/page.tsx`, `clinics/page.tsx`, `clinics/[id]/page.tsx`, `departments/page.tsx`
- `src/app/(auth)/layout.tsx`
- `src/app/(protected)/layout.tsx`
- `src/app/(protected)/admin/page.tsx`
- `src/app/(protected)/dashboard/page.tsx`
- `src/components/layout/dashboard-shell.tsx` (new)
- `src/components/layout/site-header.tsx`
- `src/components/admin/admin-console.tsx`
- `src/app/globals.css`
- `PROGRESS.md`

### Global Image Upload System
- **Audit result**: only two user-facing manual image URL inputs existed — the registration form (`Profile image URL (optional)`) and the operator provider profile form (`Profile image URL` with URL fallback). No other image URL inputs/placeholders/fallbacks were found; verification-document links remain plain private document URLs (non-image fields, intentionally unchanged) and public catalog/admin views are display-only.
- **Shared upload utilities**:
  - Added `src/lib/image-upload.ts`: shared client validation matching backend rules (`image/png`, `image/jpeg`, `image/webp`, `image/gif`, max 5 MB, non-empty), data-URL reading for local previews, safe filename sanitization, and `uploadImageFile()` calling the existing `POST /api/v1/uploads/image` endpoint through `apiFetch` (no new upload endpoint/system).
  - Added `src/components/shared/image-upload-field.tsx`: reusable upload-only image field with avatar preview (before upload via local data URL and after upload via returned URL), hidden file input, upload/replace/remove actions, uploading spinner state, inline error state, and no URL input or fallback.
- **Registration form (Patient and Doctor/Clinic signup)** (`src/components/auth/register-form.tsx`):
  - Replaced the optional `Profile image URL` text input with the shared file uploader (`#register-image-file`); local preview appears immediately after choosing a file.
  - Account creation submits only `name`, `email`, `password`, `accountType` (no `image` URL). After signup succeeds, the selected file is uploaded through the authenticated ImgBB endpoint and saved to the Better Auth user `image` field via `authClient.updateUser({ image })`.
  - Image remains optional: if the post-signup upload fails, the account is still created and the success screen shows the error with a `Retry photo upload` action. Submit button shows uploading state while the photo uploads.
- **Dashboard profile photo** (`src/app/(protected)/dashboard/page.tsx`):
  - Added an upload/replace/remove profile photo control to the account details card for all authenticated users, using the same ImgBB endpoint and `authClient.updateUser({ image })`; updates the displayed profile state and persists to the user document.
- **Operator provider profile image** (`src/components/operator/provider-profile-manager.tsx`):
  - Removed the manual `Profile image URL` input and the unconfigured-server URL fallback; replaced with the shared uploader (`#provider-image-file`) with upload/replace/remove, preview, uploading and error states, and clinic rounded shape support.
  - Provider profile image is now mandatory: client validation blocks saving/submitting without an uploaded image, and rejected-profile resubmit is blocked until an image exists. Upload checklist copy updated to reference device uploads.
  - Removed unused `fetchUploadStatus`/`uploadConfigured`/file-handler code from the profile manager; shared upload errors now show inline and clear stale validation errors on a new upload attempt.
- **Server enforcement** (`care-sync-server`):
  - Reused existing `src/lib/imgbb.ts` and `src/modules/upload/*` endpoint/service unchanged in structure (credentials remain server-side only).
  - `createProviderSchema` now requires a valid `image` URL (the URL returned by ImgBB upload) on provider creation; `submitOwnProviderProfile` rejects submission when the profile has no image.
  - Updated the unconfigured-upload error message in `src/lib/imgbb.ts` to remove the old "Provide a profile image URL instead" fallback instruction.

### Changed / created files (Global Image Upload System)
- `src/lib/image-upload.ts` (new)
- `src/components/shared/image-upload-field.tsx` (new)
- `src/components/auth/register-form.tsx`
- `src/app/(protected)/dashboard/page.tsx`
- `src/components/operator/provider-profile-manager.tsx`
- `PROGRESS.md`
- Server: `src/lib/imgbb.ts`, `src/modules/provider/provider.validation.ts`, `src/modules/provider/provider.service.ts`, `PROGRESS.md`

### Phase 6 — Slots & Appointment Booking
- **Data layer & shared UI**:
  - Added `src/types/appointments.ts` (slot/appointment statuses, public slots/availability, operator slot, appointment DTOs, query/filter types, pagination responses).
  - Added `src/lib/appointments.ts`: public `fetchDoctorAvailability`/`fetchDoctorSlots`; patient `bookAppointment`, `fetchMyAppointments`, `fetchMyAppointment`, `cancelMyAppointment`; operator `fetchOperatorSlots`, `createOperatorSlot`, `createOperatorSlotsBulk`, `updateOperatorSlot`, `deleteOperatorSlot`, `setOperatorSlotBlocked`, `fetchOperatorAppointments`, `fetchOperatorAppointment`, `updateOperatorAppointmentStatus`; admin `fetchAdminAppointments`/`fetchAdminAppointment`.
  - Extended `src/lib/format.ts` with date-only parsing/formatting without UTC shift (`parseDateOnly`, `toDateInputValue`, `todayDateString`, `addDaysToDateString`, `formatDateOnly`), time labels/ranges, date-time formatting, consultation-mode labels, slot/appointment status labels.
  - Added `SlotStatusBadge` and `AppointmentStatusBadge` to `src/components/shared/status-badge.tsx`.
- **Public doctor booking** (`src/components/catalog/doctor-booking.tsx`, integrated into `src/components/catalog/doctor-detail.tsx`):
  - Replaced the disabled “Book appointment” CTA with a real anchor to a live booking card on the doctor detail page.
  - Loads real availability for today..+29 days from the public API, shows a 3×10-day date strip with per-day open-slot counts, available/unavailable states, time/fee/mode/clinic per slot, loading skeletons, empty and error+retry states.
  - Booking dialog handles guest (sign in/create account with safe `?next=` return to the doctor page), non-patient accounts (blocked with explanation), and patient confirmation with server-derived fee/mode summary; success dialog shows the appointment code/status and links to `/appointments`; `409` conflicts refresh availability.
  - `src/components/auth/login-form.tsx` now honors a safe same-origin `next` query param after email/password and Google sign-in (defaults to `/dashboard`).
- **Patient appointments** (`src/app/(protected)/appointments/page.tsx`, `src/components/appointments/patient-appointments.tsx`):
  - Upcoming/Past/All tabs, status filter, pagination, loading/empty/error states, appointment cards with code, provider/department/clinic, date/time, mode, fee, status badge and cancellation summary.
  - Detail dialog with appointment summary and status history; cancel eligible appointments via accessible `ConfirmDialog` + toast; completed/cancelled appointments cannot be cancelled; only the patient's own appointments are ever fetched.
- **Operator slot management** (`src/app/(protected)/operator/slots/page.tsx`, `src/components/operator/slot-manager.tsx`):
  - Checks the operator's own provider profile; shows locked/empty states for missing, pending, rejected or inactive profiles; approved+active providers get the full manager.
  - Upcoming/Previous/All scope, status/date filters, pagination, slot table with date/time/mode/fee/status and edit/block/unblock/delete actions gated by server-provided capabilities.
  - Individual create/edit dialog with client-side validation mirroring the server (future date/time, end after start, fee bounds, offered modes); bulk generator dialog with date range, weekday selection, time window, duration, fee/mode, live slot/day count preview and limits; delete via `ConfirmDialog`; block/unblock with toasts and refresh.
- **Operator appointment queue** (`src/app/(protected)/operator/appointments/page.tsx`, `src/components/operator/appointment-queue.tsx`):
  - Own-provider queue with Upcoming/Past/All tabs, status/date filters, debounced search by appointment code or patient name/email, pagination, loading/empty/error states.
  - Appointment rows with code, patient summary, visit mode/fee, status badge and contextual actions only for valid transitions: Confirm (`pending`), Start (`pending|confirmed`), No-show (`pending|confirmed`), Cancel with optional reason (`pending|confirmed`), Complete (`in-progress`); `ConfirmDialog`/cancel dialog + toasts; detail dialog with summary and status history.
- **Admin appointment oversight** (`src/components/admin/admin-appointments.tsx`, updated `src/components/admin/admin-console.tsx`):
  - New Appointments tab (`/admin?tab=appointments`) with platform-wide list, status/date/provider/patient/code filters, pagination, loading/empty/error states, and a detail dialog with summary + status history using minimal sensitive data. No payment/analytics UI.
- **Navigation & workspace links**:
  - `src/components/layout/dashboard-shell.tsx`: patient nav adds My Appointments (`/appointments`); operator nav adds Slot Management (`/operator/slots`) and Appointment Queue (`/operator/appointments`); admin nav adds Appointment Oversight (`/admin?tab=appointments`); active-route detection covers all new routes/tabs.
  - `src/app/(protected)/dashboard/page.tsx`: patient workspace links to `/appointments`; approved operator alert links to slot management/queue; copy updated for real booking.
  - `src/app/(protected)/operator/page.tsx`: approved operator next steps link to slot management and appointment queue.
- **Scope note**: no Stripe/payment UI, card data, paid status, receipts or payment history were added; Phase 7 can extend the existing appointment flows.
- **Google OAuth social login (live credentials)**:
  - Added `src/lib/auth-redirect.ts`: safe `next` path resolution (rejects protocol-relative/unsafe targets and falls back to `/dashboard`), auth page URL builder, and `readAuthErrorFromQuery()` that maps Better Auth/Google OAuth error codes (`access_denied`, state expiry, account-linking/email errors, etc.) to safe user-facing messages, strips `error`/`error_description` from the URL while preserving `next`, and never echoes raw query text.
  - `src/components/auth/login-form.tsx` and `src/components/auth/register-form.tsx`: Google buttons stay disabled while the server provider flag loads (`Checking Google sign-in...`), then enable when `/api/v1/auth/providers` reports Google configured; social sign-in passes `callbackURL` using the safe `next` path and `errorCallbackURL` back to the current auth page (preserving `next`); cancelled/failed OAuth returns show a friendly Alert + toast (register Google button also gained a loading/redirecting state).
  - After a successful Google sign-up, new users are created by the server as approved patients (`role: user`); existing email/password accounts link to Google (server trusted provider config). The app redirects to the safe `next` path or `/dashboard` per Better Auth `callbackURL`.

### Changed / created files (Phase 6)
- `src/types/appointments.ts` (new)
- `src/lib/appointments.ts` (new)
- `src/lib/format.ts`, `src/components/shared/status-badge.tsx`
- `src/components/catalog/doctor-booking.tsx` (new), `src/components/catalog/doctor-detail.tsx`
- `src/components/auth/login-form.tsx`, `src/components/auth/register-form.tsx`
- `src/lib/auth-redirect.ts` (new)
- `src/components/appointments/patient-appointments.tsx` (new)
- `src/components/operator/slot-manager.tsx`, `src/components/operator/appointment-queue.tsx` (new)
- `src/components/admin/admin-appointments.tsx` (new), `src/components/admin/admin-console.tsx`
- `src/app/(protected)/appointments/page.tsx` (new)
- `src/app/(protected)/operator/slots/page.tsx`, `src/app/(protected)/operator/appointments/page.tsx` (new)
- `src/components/layout/dashboard-shell.tsx`
- `src/app/(protected)/dashboard/page.tsx`, `src/app/(protected)/operator/page.tsx`
- `PROGRESS.md`

### Phase 7 — Stripe Payments (Option B: 15-minute payment deadline)
- **Payment data layer & shared UI**:
  - Added `src/types/payments.ts` (`PaymentStatus`, `Transaction`, `AppointmentPaymentInfo`, `CheckoutSessionResponse`, `CheckoutSessionResult`, list/query types) and extended `src/types/appointments.ts` with `paymentStatus`, `paymentDeadline`, `paidAt`, `canPay`, `paymentExpired`, `latestTransactionId`, and `"system"` actor support.
  - Added `src/lib/payments.ts`: patient checkout (`POST /payments/checkout` with only `{ appointmentId }`), appointment payment info, payment history, transaction detail, checkout session status, authenticated receipt blob download (Bearer token + 401 refresh), and admin transaction list/detail wrappers.
  - Extended `src/lib/format.ts` with `formatPaymentAmount`, `formatCountdown`, and `PAYMENT_STATUS_LABELS`; added `PaymentStatusBadge` to `src/components/shared/status-badge.tsx`.
- **Patient appointments payment UI** (`src/components/appointments/patient-appointments.tsx`):
  - Each appointment card shows payment status badge and payment messaging (confirmed/paid message with paid date; unpaid with remaining `Pay within MM:SS` countdown driven by server `paymentDeadline` + 1s timer; failed attempts explain retry is available before deadline; expired appointments explain automatic system cancellation and slot release; system-cancelled wording distinct from patient cancellation).
  - `Pay now` button appears only when server `canPay` is true and time remains; clicking calls backend checkout and redirects the browser to the returned Stripe hosted Checkout URL (`Opening checkout...` loading state). Button disables at deadline, triggers a one-time status refresh, and no payment action is offered after deadline. Errors use Sonner toasts, never `alert()`.
  - Added **Payment history** section: status filter (`all|unpaid|paid|failed|expired`), paginated table with transaction code, appointment reference, provider, formatted amount, date, status badge, failure reason, and `Receipt` action only for verified paid transactions. Receipt downloads via authenticated endpoint with success/error toasts.
  - Appointment detail dialog shows payment status/deadline info; existing cancellation/booking flows preserved.
- **Payment result pages** (protected App Router routes with Suspense around `useSearchParams`):
  - `src/components/payments/payment-result.tsx` shared component and `src/app/(protected)/payments/success/page.tsx`, `cancel/page.tsx`, `failure/page.tsx`.
  - Success page fetches `GET /payments/checkout-sessions/:sessionId` from the backend and never marks paid from URL params/redirect: shows `Payment confirmed` only for backend-verified `paid` state with appointment reference, amount, status line and `Download receipt`; for `unpaid` shows `Waiting for Stripe confirmation` with auto-polling every 4s (up to 8 polls) plus manual `Refresh status`; failed/expired states render their own messages. Missing session id shows `Payment reference missing` and never confirms payment.
  - Cancel page states payment was not completed, appointment remains unpaid, deadline is not reset/extended, shows appointment reference and retry guidance; if backend reports already paid, shows confirmed state with receipt instead.
  - Failure page shows failed payment details/failure reason, appointment reference, never marks paid; if backend reports paid/expired it reflects that verified state instead.
- **Admin Transaction Audit** (`src/components/admin/admin-transactions.tsx`, updated `src/components/admin/admin-console.tsx`):
  - New Transactions tab (`/admin?tab=transactions`) with server-side pagination, search by transaction/appointment reference or Stripe refs, status filter, from/to date filters, loading/empty/error states, and transactions table with patient/provider references, amount/currency, timestamps and status badge.
  - Read-only detail dialog (`Transaction audit details`) shows transaction/appointment/patient/provider references, amount/currency, deadline, created/paid/failed/expired timestamps, Stripe Checkout Session / Payment Intent / event refs, failure reason, and a lock note that records are read-only and admins cannot manually mark a payment as successful. No mutation action exists in UI or API.
- **Navigation**: `src/components/layout/dashboard-shell.tsx` admin sidebar adds `Transaction Audit` (`/admin?tab=transactions`, `CreditCard` icon) with active-state detection for the tab.
- **Scope note**: no Phase 8 features (prescriptions, reviews, analytics/earnings, AI assistant) were added; no client-side Stripe secret keys or publishable key required for hosted Checkout.

### Changed / created files (Phase 7)
- `src/types/payments.ts` (new), `src/types/appointments.ts`
- `src/lib/payments.ts` (new), `src/lib/format.ts`
- `src/components/shared/status-badge.tsx`
- `src/components/appointments/patient-appointments.tsx`
- `src/components/payments/payment-result.tsx` (new)
- `src/app/(protected)/payments/success/page.tsx`, `cancel/page.tsx`, `failure/page.tsx` (new)
- `src/components/admin/admin-transactions.tsx` (new), `src/components/admin/admin-console.tsx`
- `src/components/layout/dashboard-shell.tsx`
- `PROGRESS.md`

### Phase 9 — Analytics
- **Data layer & API clients**:
  - `src/types/analytics.ts`: types mirroring the server DTOs (range presets/metadata, operator overview, admin overview/doctors/revenue, trend points, department/provider breakdowns, pagination).
  - `src/lib/analytics.ts`: authenticated `apiFetch` wrappers for `GET /operator/analytics/overview` and `GET /admin/analytics/overview|doctors|revenue`; the query builder sends `range` plus `from`/`to` only for `custom`, and provider filters/pagination for doctors.
  - `src/lib/analytics-format.ts`: display formatting helpers for currency, percentages, ratings, range labels, bucket labels and chart scales.
- **Shared analytics UI** (`src/components/analytics/`):
  - `analytics-range-filter.tsx`: presets Today / Last 7 days / Last 30 days / This month / This year / Custom range; custom `from`/`to` date inputs with client validation matching the server (both dates required, valid `YYYY-MM-DD`, end ≥ start, max 366 days) and `Apply range`; shows resolved UTC window/duration and granularity; `Refresh` reloads the current range.
  - `metric-card.tsx`: reusable summary card with label/value/helper/icon and loading state.
  - `analytics-charts.tsx`: dependency-free responsive SVG bar charts (accessible `role="img"` with labels and empty messages "No appointments in this range" / "No successful payments in this range"); no chart library was installed or added.
  - `operator-analytics.tsx`: practice analytics page scoped to the authenticated operator's provider; summary cards (Total appointments, Completion rate, Total revenue with successful payment count, Average rating with visible review count), appointment status breakdown, daily/monthly appointment trend, revenue trend, top departments list, date-basis explanation ("How metrics are dated": appointment startAt UTC, paid payment paidAt UTC, review createdAt UTC), loading skeleton, error state with retry (e.g. pending operator `403`), empty states and refresh.
  - `admin-analytics.tsx`: admin analytics panel with all-time platform snapshot cards (registered users, patients, operators, doctors, clinics, providers — clearly labeled as not affected by the date range), date-filtered activity cards (total/active/completed/cancelled appointments, platform revenue, average rating), appointment/revenue trend charts, provider verification overview, top departments/specialties, top providers, revenue breakdown, and a paginated provider performance table with provider type and verification status filters; loading skeleton, empty/error/refresh states.
- **Routes & navigation**:
  - New operator page `src/app/(protected)/operator/analytics/page.tsx` rendering `OperatorAnalytics`.
  - `src/components/layout/dashboard-shell.tsx`: operator `Analytics` link (`/operator/analytics`) and admin `Analytics` link (`/admin?tab=analytics`) with active-state mapping.
  - `src/components/admin/admin-console.tsx`: new `analytics` tab (`#admin-tab-analytics`, URL-synced `/admin?tab=analytics`) rendering `AdminAnalytics`; admin grid updated to `xl:grid-cols-4`.
- **Scope note**: no AI assistant or other Phase 10 features were added; existing dashboards/pages were not redesigned.

### Analytics Refresh Bug Fix (post-Phase 9)
- **Root cause**: reproduced against the live API and MongoDB aggregation; the backend data was fresh (5 → 6 appointments and status transitions appeared immediately in API responses). The stale UI was a frontend data-lifecycle bug: `OperatorAnalytics` and `AdminAnalytics` only fetched on mount, range/filter change or manual `Refresh`. When a patient booked an appointment or an operator changed an appointment status in another tab/window, returning focus to an already-open Analytics tab did not refetch, so the previously loaded data stayed on screen. Browser Back/sidebar re-entry and full reload did refetch, and manual `Refresh` worked but cleared the page to a skeleton and was not triggered on focus. Analytics responses also had no explicit cache policy (`Cache-Control` absent; plain `fetch` without `cache` option).
- **Fix**:
  - Added `src/hooks/use-refresh-on-focus.ts`: refetches on `visibilitychange` (when visible), window `focus`, and bfcache `pageshow` (`event.persisted`), throttled to 1 second to collapse paired visibility+focus events and avoid request bursts; no polling/timers.
  - Wired the hook into `OperatorAnalytics` and `AdminAnalytics` with a stable `useCallback` refresh trigger.
  - Split initial/range `loading` (skeleton) from background `busy` refresh: initial load and range changes still show the skeleton, while focus/manual refresh keeps existing data visible and disables/spins the `Refresh` button until fresh data arrives. Added loaded-range/query keys for admin overview/revenue/doctors and preserved error/retry states.
  - `src/lib/analytics.ts`: all four analytics fetches pass `cache: "no-store"` so the browser never reuses a cached analytics response.
- **Server companion** (`care-sync-server`): all four analytics controller handlers now send `Cache-Control: no-store`; aggregation logic and response shapes were unchanged because they were already live-query with no server cache.
- **Verification**: see `Verification results` → `Analytics Refresh Bug Fix`.

### Analytics Future-Dated Appointment Range Fix (post-Phase 9 follow-up)
- **Local localhost re-investigation**: signed in as the real local `doctor@gmail.com` / `Dr. Karim` operator and inspected `/operator/analytics`, the API and MongoDB. The 5 appointments were all on UTC `2026-12-18`; the newer appointments created from the patient account were future slots on `2026-12-21`/`2026-12-22`. Every preset (`today`, `7d`, `30d`, `month`, `year`) ended at UTC today (`2026-12-18`) and therefore correctly returned `5`; the UI showed `5` matching the API. The focus/tab-switch request fired once, returned `200` with `Cache-Control: no-store`, was not served from disk cache, and the Console had no errors. The earlier focus-refresh fix was working; the remaining issue was date-range semantics, not a stale response.
- **Root cause (backend range resolution + client default)**: `month` and `year` presets were resolved to end at UTC today (month-to-date/year-to-date), and both operator and admin analytics defaulted to `30d`. A newly booked appointment with a future `startAt` later in the current month/year was therefore outside the default and every preset window, so the API and UI stayed at the old count.
- **Fix**:
  - Server `care-sync-server/src/modules/analytics/analytics.range.ts`: `month` now resolves to the full UTC calendar month (`YYYY-MM-01` through the last day) and `year` to the full UTC calendar year (`YYYY-01-01` through `YYYY-12-31`). `today`, `7d` and `30d` remain trailing windows ending on the current UTC day.
  - Client `operator-analytics.tsx` and `admin-analytics.tsx`: default range changed from `30d` to `month`, so the default view includes upcoming appointments later in the current month.
  - `analytics-range-filter.tsx`: helper copy now states that This month and This year include upcoming appointments in the current period.
- **Limitations**: analytics remains UTC-only (no per-user timezone selection); `today`, `7d` and `30d` intentionally still exclude future-dated appointments; appointments in a future month/year require selecting that period or a custom range; no new preset (e.g. Upcoming/All time) was added.
- **Verification**: see `Verification results` → `Analytics Future-Dated Appointment Range Fix`.

### Pre-Phase 10 Corrections (post-Phase 9)
- **Operator appointment payment details (Correction 1)**:
  - Added an informational Payment card to the operator Appointment Queue `Appointment details` dialog in `src/components/operator/appointment-queue.tsx`, showing the stored `paymentStatus` badge (`Unpaid`, `Paid`, `Failed`, `Expired`), formatted consultation amount and currency (`$100.00` + `USD`), paid date when present, deadline/expired/failed/unpaid explanation, and an explicit note that appointment actions do not depend on payment status.
  - Uses the authoritative server appointment fields (`paymentStatus`, `consultationFee`, `paymentCurrency`, `paidAt`, `paymentDeadline`); never infers Paid from Checkout Session creation or a success-page visit and never displays Stripe/transaction internals.
  - Added `paymentCurrency` to the client `Appointment` type; server DTO now supplies the configured `PAYMENT_CURRENCY` (`usd`) for operator, patient and admin appointment responses.
  - Opening Details now fetches fresh appointment detail via the existing `GET /operator/appointments/:id` wrapper, and the queue now refreshes on focus/visibility (`useRefreshOnFocus`) and updates the open dialog from the refreshed list, so payment status updates after payment completion without page reload.
  - Unpaid appointments keep Confirm enabled and follow the existing server status transitions unchanged; no payment-based confirmation restrictions or authorization changes were added.
- **Public navbar alignment (Correction 2)**:
  - Updated `src/components/layout/site-header.tsx` so the public desktop and mobile navigation shows the requested labels/destinations: `Home` (`/`), `Find Specialists` (`/doctors`), `Clinics & Departments` (single menu item linking to existing `/clinics` and `/departments` routes), `How It Works` (`/#how-it-works`), `Why CareSync` (`/#why`) and `AI Health Assistant` (`/ai-health-assistant`).
  - Added active-state handling for route links and the combined Clinics & Departments menu, preserved responsive mobile navigation (menu toggle, `aria-expanded`/`aria-controls`, closing on navigation), and kept Sign in/Get started and authenticated dashboard/sign-out actions.
  - Added `src/app/(site)/ai-health-assistant/page.tsx`, an honest "Coming soon" informational placeholder explaining planned capabilities, privacy and emergency limitations, with links to existing care routes; no AI chat, diagnosis feature or invented API was implemented.
- **Limitations**: backend payment statuses remain `unpaid|paid|failed|expired` (no separate `pending` state); amount uses the appointment consultation fee and configured `PAYMENT_CURRENCY` (`usd`) because the appointment DTO does not store a per-appointment currency/breakdown; the AI Health Assistant is only an entry-point placeholder until Phase 10 is approved.
- **Verification**: see `Verification results` -> `Pre-Phase 10 Corrections`.

### Changed / created files (Pre-Phase 10 Corrections)
- `src/components/operator/appointment-queue.tsx`
- `src/components/layout/site-header.tsx`
- `src/types/appointments.ts`
- `src/app/(site)/ai-health-assistant/page.tsx` (new)
- `PROGRESS.md`

### Styling Fix - Tailwind v4 PostCSS Pipeline (post-Phase 9)
- **Symptom**: pages rendered nearly like unstyled plain HTML with Tailwind utility classes absent, while dev/build appeared to succeed.
- **Root cause**: Tailwind v4 was wired only through the Turbopack loader rule in `next.config.ts` (`@tailwindcss/turbopack` for `*.css`). When Next fell back to webpack on this machine, that loader did not run, so the emitted CSS contained uncompiled `@theme`, `@utility` and `@apply` rules (e.g. `90e01670b4af438d.css` 8,779 bytes and `f7fd56a23c2f01d1.css` 67,300 bytes, missing `.hidden`). Earlier local verification had masked this by manually overwriting `.next` CSS artifacts; that injection is no longer used or relied on.
- **Fix**:
  - Added `postcss.config.mjs` using Tailwind's standard PostCSS plugin: `@tailwindcss/postcss`.
  - Removed the `turbopack.rules` Tailwind loader block from `next.config.ts` (kept `reactCompiler: true`); PostCSS now runs for both Turbopack and webpack.
  - Replaced `@tailwindcss/turbopack` with exact `"@tailwindcss/postcss": "4.3.3"` in `package.json` / `package-lock.json` (matching installed `tailwindcss` `4.3.3`).
  - Updated `AGENTS.md` styling notes and this file; `src/app/globals.css` and `src/app/layout.tsx` were not changed and their existing Tailwind imports/theme/custom utilities now compile normally.
- **Scope**: no redesign, no component replacement/removal, no styling-system change, no new runtime dependencies, no `.env` edits, no Phase 10 work.
- **Local environment limitation**: Windows Smart App Control blocks native Next/Turbopack binaries on this machine (`An Application Control policy has blocked this file`), so local dev/build verification used the existing `--webpack` + WASM workaround (`NEXT_TEST_WASM=1`, `NEXT_TEST_WASM_DIR=<repo>/node_modules/@next/swc-wasm-nodejs`, `@next/swc-wasm-nodejs@16.5.3` installed with `--no-save`). No npm scripts or project config were changed for this machine-specific issue; the PostCSS integration itself is bundler-agnostic.
- **Verification**: see `Verification results` -> `Styling Fix - Tailwind v4 PostCSS Pipeline`.

### Changed / created files (Styling Fix)
- `postcss.config.mjs` (new)
- `next.config.ts`
- `package.json`, `package-lock.json`
- `AGENTS.md`, `PROGRESS.md`

### Changed / created files (Analytics Future-Dated Appointment Range Fix)
- `src/components/analytics/operator-analytics.tsx`
- `src/components/analytics/admin-analytics.tsx`
- `src/components/analytics/analytics-range-filter.tsx`
- `PROGRESS.md`

### Changed / created files (Analytics Refresh Bug Fix)
- `src/hooks/use-refresh-on-focus.ts` (new)
- `src/components/analytics/operator-analytics.tsx`, `src/components/analytics/admin-analytics.tsx`, `src/lib/analytics.ts`
- `PROGRESS.md`

### Phase 8 — Prescriptions & Reviews (Phase 8A digital prescriptions + Phase 8B reviews & ratings)
- **Data layer & API clients**:
  - Added `src/types/prescriptions.ts` (`Prescription`, `PrescriptionMedicine`, appointment/patient summaries, `PrescriptionInput`, list/query types) and `src/types/reviews.ts` (`PublicReview`, `PatientReview`, `AdminReview`, rating summary, doctor reviews response, create/update/query/visibility inputs).
  - Extended `src/types/catalog.ts` `PublicProvider` with `ratingAverage` and `ratingCount`; extended `src/types/appointments.ts` with `prescription: { id, issuedAt } | null` and `review: { id, rating, isVisible } | null` link summaries.
  - Added `src/lib/prescriptions.ts`: issue prescription from appointment (`POST /appointments/:id/prescriptions`), patient list (`GET /prescriptions/my`), operator list/search (`GET /operator/prescriptions`), detail (`GET /prescriptions/:id`), and authenticated print/download helpers (`GET /prescriptions/:id/print` with Bearer token + 401 refresh; print opens an HTML window and triggers the browser print dialog, download saves the server-provided attachment filename).
  - Added `src/lib/reviews.ts`: create review, update review, patient review list, public doctor reviews, admin review list/detail/visibility wrappers.
- **Shared UI**:
  - `src/components/shared/star-rating.tsx`: fractional star display (`StarRatingDisplay`) and accessible 1–5 star radio input (`StarRatingInput`).
  - `src/components/shared/prescription-detail-dialog.tsx`: loading/error/detail states with doctor, patient, appointment date/time/mode, diagnosis, consultation notes, medicines table (name, dosage, frequency, duration, instructions), advice, follow-up date, and Print / Download actions with Sonner toasts.
- **Phase 8A prescription UI**:
  - Operator appointment queue (`src/components/operator/appointment-queue.tsx`): `Prescribe` action for `in-progress`/`completed` appointments without a prescription and `View Rx` once issued (row + detail dialog); refresh after issuance. `src/components/operator/prescription-issue-dialog.tsx`: diagnosis, consultation notes, dynamic multi-medicine rows (name, dosage, frequency, duration, optional instructions; add/remove up to 20), optional advice and follow-up date, inline validation and server error display, no native `alert()`.
  - Operator prescriptions page (`/operator/prescriptions`, `src/components/operator/operator-prescriptions.tsx`): debounced search by appointment code/patient/diagnosis, paginated table with patient/diagnosis/medicine count/issued date, loading/empty/error states, prescription detail dialog with print/download.
  - Patient appointments (`src/components/appointments/patient-appointments.tsx`): `Prescription` action when the appointment DTO has a prescription link (card + detail dialog); `Write review` for completed doctor appointments and `{rating}/5 · Edit review` once a review exists; review dialog (`src/components/reviews/review-dialog.tsx`) supports create/edit, loads the existing review, shows hidden-by-moderation notice and reason, 1–5 star input, optional comment (≤2000), inline validation/errors, refresh after save.
  - Patient prescriptions page (`/prescriptions`, `src/components/prescriptions/patient-prescriptions.tsx`): paginated prescription cards with doctor, appointment date/time/mode, medicine count/names, diagnosis, and `View & print` detail dialog.
- **Phase 8B public reviews, ratings & admin moderation**:
  - `src/components/reviews/doctor-reviews.tsx`: paginated (page size 6) visible reviews with average rating/total count summary, anonymized reviewer names, verified patient label, edited marker, loading/empty/error states, pagination scrolling to `#reviews`.
  - Public doctor detail (`src/components/catalog/doctor-detail.tsx`): hero rating link to `#reviews` (average/count or honest `No reviews yet`), patient rating row in practice details, reviews section below; doctor cards (`src/components/catalog/doctor-card.tsx`) show star rating summary when reviews exist or `No patient reviews yet`.
  - Admin moderation (`src/components/admin/admin-reviews.tsx`, updated `src/components/admin/admin-console.tsx`): new Reviews tab (`/admin?tab=reviews`) with visibility filter (`all|visible|hidden`), debounced search, paginated table (patient/doctor/rating/comment/visibility/submitted), read-only review detail dialog with patient and moderation metadata, Hide/Restore moderation dialog with optional reason (≤500) and inline errors/toasts.
- **Navigation** (`src/components/layout/dashboard-shell.tsx`): patient `My Prescriptions` (`/prescriptions`), operator `Prescriptions` (`/operator/prescriptions`), admin `Review Moderation` (`/admin?tab=reviews`) with active-state detection; patient appointments page header links to `/prescriptions`.
- **Scope note**: no analytics/earnings, AI assistant or other Phase 9 features were added.

### Changed / created files (Phase 8)
- `src/types/prescriptions.ts` (new), `src/types/reviews.ts` (new), `src/types/catalog.ts`, `src/types/appointments.ts`
- `src/lib/prescriptions.ts` (new), `src/lib/reviews.ts` (new)
- `src/components/shared/star-rating.tsx` (new), `src/components/shared/prescription-detail-dialog.tsx` (new)
- `src/components/operator/prescription-issue-dialog.tsx` (new), `src/components/operator/operator-prescriptions.tsx` (new), `src/components/operator/appointment-queue.tsx`
- `src/components/prescriptions/patient-prescriptions.tsx` (new)
- `src/components/reviews/review-dialog.tsx` (new), `src/components/reviews/doctor-reviews.tsx` (new)
- `src/components/appointments/patient-appointments.tsx`
- `src/components/catalog/doctor-detail.tsx`, `src/components/catalog/doctor-card.tsx`
- `src/components/admin/admin-reviews.tsx` (new), `src/components/admin/admin-console.tsx`
- `src/components/layout/dashboard-shell.tsx`
- `src/app/(protected)/prescriptions/page.tsx` (new), `src/app/(protected)/operator/prescriptions/page.tsx` (new)
- `PROGRESS.md`

### Changed / created files (Phase 9)
- `src/types/analytics.ts` (new), `src/lib/analytics.ts` (new), `src/lib/analytics-format.ts` (new)
- `src/components/analytics/analytics-range-filter.tsx` (new), `metric-card.tsx` (new), `analytics-charts.tsx` (new), `operator-analytics.tsx` (new), `admin-analytics.tsx` (new)
- `src/app/(protected)/operator/analytics/page.tsx` (new)
- `src/components/layout/dashboard-shell.tsx`, `src/components/admin/admin-console.tsx`
- `PROGRESS.md`

## Verification results

### Styling Fix - Tailwind v4 PostCSS Pipeline (post-Phase 9)
- `npx tsc --noEmit` - passed.
- `npm run lint` - passed (0 errors, 0 warnings).
- Clean production build (`npx next build --webpack` with the local WASM workaround after deleting `.next`) - passed; all 23 routes generated including `/ai-health-assistant`.
- Generated production CSS inspected (no manual injection):
  - `.next/static/css/64318a04aebf8671.css` (132,903 bytes) starts with `/*! tailwindcss v4.3.3 | MIT License | https://tailwindcss.com */` and contains `.hidden`, `.flex`, `.xl\:flex`, `.bg-background`, `.text-foreground`, `.rounded-xl`, `.shadow-soft`, `.glass-panel`, `.bg-grid-soft` and `--font-plus-jakarta`.
  - `.next/static/css/70bf1e8b1281d022.css` (5,382 bytes) contains generated `@font-face` CSS for Plus Jakarta Sans.
  - No raw `@theme`, `@utility` or `@apply` rules remain in the emitted CSS.
- Production browser verification (`styling-verify.mjs`, headless Chrome/CDP against `npm run start` serving the clean build, no CSS injection) - **102/102 checks passed**:
  - verified homepage (desktop 1440px and mobile 390px), `/doctors`, `/doctors/[id]`, `/appointments`, `/operator` (desktop and mobile), `/admin`, `/ai-health-assistant` (desktop and mobile);
  - each page confirmed stylesheet links loaded, CSSOM compiled rules with Tailwind marker/font variable/responsive rules, themed body background/foreground/font, Plus Jakarta Sans heading typography, sticky themed header, card radius/shadow/background, styled interactive controls, and no horizontal overflow;
  - public doctor detail booking confirmation dialog verified: centered fixed themed card shell with radius/shadow/border, fixed dimming overlay, Plus Jakarta Sans dialog title, visible close button, opens and closes correctly;
  - desktop nav visible / mobile menu toggle hidden at 1440px, desktop nav hidden / mobile toggle visible at 390px;
  - all stylesheet responses were `200 text/css` and served compiled non-empty CSS; no failed CSS/script/document network requests; no console/runtime errors.
- Development browser verification (`npx next dev --webpack` with local WASM workaround, same headless Chrome/CDP harness, no CSS injection) - **112/112 checks passed**:
  - same page, responsive, navigation, card, button, typography, booking dialog and network/console checks all passed; dev `layout.css` responses were `200 text/css` with compiled Tailwind utilities and no console/runtime errors.
- Browser screenshots captured for desktop/mobile home, doctors, doctor detail, booking dialog, appointments, operator, admin and AI Health Assistant pages under the temporary verification directory.
- Verification fixtures (temporary users, provider, slots, appointment) were cleaned up; baseline database counts were restored and matched (`user=6, providers=3, departments=6, appointments=12, transactions=5, reviews=1, slots=30, prescriptions=3`).
- No Git commits or pushes were performed; `.env` files were not modified and no secrets were printed. Phase 10 was not started.

### Pre-Phase 10 Corrections (post-Phase 9)
- `npx tsc --noEmit` - passed.
- `npm run lint` — passed (0 errors, 0 warnings).
- Production build — passed with the local Windows Smart App Control workaround (`NEXT_TEST_WASM_DIR`/`NEXT_TEST_WASM=1` + `npx next build --webpack`); generated routes include the new `/ai-health-assistant` page. Native Turbopack/SWC binaries are blocked by the local Application Control policy, so `next build`/`next dev` with Turbopack cannot run on this machine; the webpack fallback does not run the `@tailwindcss/turbopack` CSS loader, so local browser verification injected Tailwind CSS compiled with the installed `@tailwindcss/node`/`oxide` packages for layout/responsive assertions. No repo config or dependency was changed for this workaround.
- Live API/DB + headless Chrome verification (`correction-verify.mjs`) — **44/44 checks passed**, covering:
  - appointment APIs for operator/patient/admin include `paymentCurrency: "usd"` and the stored payment states `paid`/`failed`/`expired`/`unpaid` for seeded appointments;
  - operator detail dialogs show Paid/Failed/Expired/Unpaid badges, `$100.00`, `USD`, paid date and explanatory/informational-only copy for each state, and expose no Stripe or transaction internals;
  - an unpaid appointment with no transaction shows Unpaid and its Confirm button stays enabled; confirming through the UI succeeds (`status: confirmed`, `paymentStatus: unpaid`);
  - opening Details fetches `GET /operator/appointments/:id` and shows a newly paid status even when the list snapshot was stale; with the detail dialog open, a focus/visibility refresh updates the displayed status from Unpaid to Paid after payment completion;
  - desktop navbar shows Home, Find Specialists, Clinics & Departments (dropdown with `/clinics` and `/departments`), How It Works (`/#how-it-works`), Why CareSync (`/#why`) and AI Health Assistant (`/ai-health-assistant`), with active states and working hash navigation to existing home sections;
  - mobile 390px navbar hides desktop links, opens/closes the accessible menu, includes all requested destinations plus Sign in/Get started when signed out and Open dashboard/Sign out when signed in, closes on link navigation, and has no horizontal overflow; AI Health Assistant placeholder shows Coming soon/In development/no-AI-chat copy, no chat inputs, and links to existing care routes;
  - test cleanup removed only temporary users/provider/slots/appointments/transactions; baseline and post-cleanup counts matched (`user=6, providers=3, departments=6, appointments=12, transactions=5, reviews=1, slots=30, prescriptions=3`).
- Phase 1–9 regression: `phase9-client-test.mjs` — **84/84 checks passed** (updated the temporary harness's old "Doctors" navbar-label assertion to the new "Find a verified doctor" page heading, since the public navbar label is now `Find Specialists` by requirement); `analytics-refresh-verify.mjs` — **45/45 checks passed**; server `phase9-server-test.mjs` — **99/99 checks passed**; server `npx tsc --noEmit` and `npm run build` passed.
- No Git commits or pushes were performed; `.env` files were not modified and no secrets were printed. Phase 10 was not started.

### Analytics Future-Dated Appointment Range Fix (post-Phase 9 follow-up)
- `npm run lint` — passed (0 errors, 0 warnings).
- `npx tsc --noEmit` — passed.
- `npm run build` — passed.
- Real local diagnostic (`local-refresh-diag.mjs`) against `localhost:3000/operator/analytics` signed in as `doctor@gmail.com` (`Dr. Karim`): API `today`/`7d`/`30d` returned `5` (all 5 appointments on UTC 2026-12-18), API `month` and `year` returned `12` (including the 7 future appointments on 2026-12-21/22, one of which was created from the patient account during the investigation); UI default `This month` showed `12` appointments, `3 of 12` completed (`25%`), `$250.00` revenue from 5 successful payments and statuses pending 5 / confirmed 2 / completed 3 / cancelled 2, matching the API; range showed Dec 1–31, 31 days; operator scope was `Dr. Karim`; synthetic focus+visibilitychange and real tab switch each triggered one `GET /api/v1/operator/analytics/overview?range=month` request; response was `200`, `Cache-Control: no-store`, `fromDiskCache: false`; Console errors/exceptions: none; custom Dec 1–31 returned `12` matching the API.
- Headless Chrome (CDP) + live API/MongoDB harness (`analytics-refresh-verify.mjs`) — **45/45 checks passed**, covering the original refresh/status/revenue/navigation/admin/isolation cases plus the future-date regression: a future appointment inside the current month was excluded from `30d` (`7`) but included in `month` (`8`); the UI default `This month` showed the full-month range and `8`; a second future booking stayed at `8` until focus refresh then updated to `9`; completing the future appointment updated API completion rate to `33.33%` (`3 of 9`) and focus refresh updated the UI to `3 of 9` (`33.3%`) with matching status breakdown.
- Regression: `phase9-client-test.mjs` **84/84 checks passed** (updated default-month/full-month/year expectations); server `phase9-server-test.mjs` **99/99 checks passed**; server `npx tsc --noEmit` and `npm run build` passed.
- Test cleanup removed only temporary verification users/providers/slots/appointments/transactions; pre-existing data was untouched (latest harness baseline and post-cleanup counts both `user=6, providers=3, departments=6, appointments=12, transactions=5, reviews=1, slots=30, prescriptions=2`; the 12th appointment was the user's own future booking created from the patient account during the investigation). No Git commits or pushes were performed.

### Analytics Refresh Bug Fix (post-Phase 9)
- `npm run lint` — passed (0 errors, 0 warnings).
- `npx tsc --noEmit` — passed.
- `npm run build` — passed.
- Headless Chrome (CDP) + live API/MongoDB harness (`analytics-refresh-verify.mjs`) — **37/37 checks passed**, covering:
  - 5 → 6 scenario: 5 appointments booked via API, initial UI showed 5 matching API; patient booked 6th via API and API immediately reported 6; UI stayed at 5 with no polling before interaction; paired `focus` + `visibilitychange` triggered exactly one analytics request and UI updated to 6 appointments; immediate duplicate events were throttled; browser response was not from disk cache and carried `Cache-Control: no-store`.
  - Status transitions: `pending → confirmed → in-progress → completed` made API report completed 1 / pending 5 / completionRate `16.67`; `visibilitychange` refresh updated UI to `1 of 6` (`16.7%`) and updated the status breakdown; second completed appointment + manual `Refresh` updated UI to `2 of 6` (`33.3%`); while the refresh request was held, existing data remained visible and the `Refresh` button was disabled.
  - Revenue: inserting a paid transaction with `paidAt` today made API report `$100` / 1 paid payment; focus refresh updated the UI Total revenue card to `$100.00` and `1 successful payment`.
  - Navigation: booking a 7th appointment while on the Appointment queue, then browser Back, sidebar re-entry, and browser reload all refetched and matched API (`7` appointments, `2` completed).
  - Presets/custom: Today, Last 7 days, Last 30 days, This month and This year all matched API and sent no `from`/`to`; custom range for today included 7 appointments; custom range excluding today returned 0 appointments, 0% completion, `$0.00` revenue and zero status counts (out-of-range appointments excluded).
  - Admin analytics: initial UI matched API; completing an appointment via API and triggering focus refreshed overview, revenue and doctors endpoints and updated completed count, platform revenue, revenue breakdown and top providers.
  - Operator isolation: second approved operator API returned 0 appointments / `$0` revenue and its UI showed isolated empty analytics with no first-provider data.
  - Cleanup removed only temporary users/providers/slots/appointments/transactions; database counts restored to the pre-test baseline (pre-existing records untouched). No Git commits/pushes.
- Regression: `phase9-client-test.mjs` **82/82 checks passed**; server `phase9-server-test.mjs` **99/99 checks passed**; server `npx tsc --noEmit` and `npm run build` passed.

### Phase 9
- `npm run lint` — passed (0 errors, 0 warnings).
- `npx tsc --noEmit` — passed.
- `npm run build` — passed; routes include new protected page `/operator/analytics` alongside existing routes.
- Headless Chrome (CDP) + live API end-to-end UI test (`phase9-client-test.mjs`) — **82/82 checks passed**, covering:
  - operator sidebar Analytics link and active state, loading skeleton while the analytics request is held, provider-scoped data and date-basis explanation;
  - operator default `30d` values: 8 appointments, 3 of 8 completed (`37.5%`), `$550.00` revenue from 5 successful payments, average rating `4.5` from 2 visible reviews; status breakdown pending 1 / confirmed 2 / in progress 0 / completed 3 / cancelled 1 / no-show 1; top departments Cardiology 5 appointments / 2 completed / `40%` completion; hidden review excluded; duplicate paid transaction deduped;
  - Today, Last 7 days, This month and This year presets (no `from`/`to` sent; monthly buckets for year), custom validation (end before start, >366 days disables Apply), valid custom range (resolved window/duration) and Refresh reloading the current range;
  - responsive no-horizontal-overflow at 1440/768/390; pending operator shows the server authorization error state with retry; approved provider with no data shows zeroed metrics, empty chart/department states and six zeroed statuses;
  - admin Analytics tab and sidebar active, loading skeleton while requests are held, snapshot cards match API and are labeled all-time/not date-filtered, activity/status/revenue/rating cards, provider verification overview, top providers/departments and revenue breakdown match API;
  - admin provider performance filters (provider type `clinic`, verification status `pending`, combined/reset) and pagination page 2; admin custom invalid/valid ranges applying consistently to overview and revenue; Refresh; responsive 1440/768/390;
  - Phase 1–8 UI regressions: admin provider/transactions/reviews tabs, operator appointments/prescriptions pages, patient appointments/payment history and dashboard, public doctor directory.
- Test cleanup removed only temporary Phase 9 users/providers/appointments/transactions/reviews; database restored to baseline. No Git commits or pushes performed; client `.env` unchanged (only `NEXT_PUBLIC_API_URL`), no secrets exposed.

### Phase 8
- `npm run lint` — passed (0 errors, 0 warnings).
- `npx tsc --noEmit` — passed.
- `npm run build` — passed; routes include new protected pages `/prescriptions` and `/operator/prescriptions` alongside existing routes.
- Headless Chrome (CDP) + live API end-to-end UI test (`phase8-client-test.mjs`) — **35/35 checks passed**, covering:
  - operator appointment queue shows `Prescribe` for an in-progress appointment and sidebar `Prescriptions` link; issuing a prescription through the dialog (diagnosis, consultation notes, two medicines with dosage/frequency/duration/instructions, advice, follow-up date) succeeds with toast, row switches to `View Rx`, and detail dialog renders all fields plus Print/Download actions;
  - operator `/operator/prescriptions` page lists patient/diagnosis/medicine count, nav link active, search by appointment code narrows results, detail dialog opens and Download saves `CareSync-Prescription-<code>.html`; no horizontal overflow;
  - patient appointments card shows `Prescription` and `Write review` actions; prescription dialog shows doctor, appointment, diagnosis, notes, medicines, advice and follow-up; Download saves the HTML prescription file;
  - patient submits a 5-star review with comment, then edits to 4 stars with updated comment; card reflects `5/5 · Edit review` → `4/5 · Edit review` with success toasts;
  - patient `/prescriptions` page lists prescriptions, nav link active, `View & print` dialog opens; page fits mobile (390px) without horizontal overflow;
  - public doctor profile shows average `4.3` and `(7 reviews)` in hero, `7 reviews` in the reviews section, anonymized reviewer names (no patient full name/email), pagination page 2 shows the remaining review (`Showing 7–7 of 7`); public profile fits mobile without overflow; doctor directory card shows `4.3` and `(7)`;
  - admin `/admin?tab=reviews` lists patient/doctor/rating/visibility, nav link active; Hide with reason succeeds and row shows Hidden; public profile excludes hidden review and recalculates rating to `4.5` / `6 reviews`; visibility filter `hidden` shows only the hidden review; Restore succeeds and public profile returns to `4.3` / `7 reviews` with the comment back; admin reviews page fits mobile without overflow;
  - Phase 7 smoke: patient appointments page still renders Payment history section.
- Backend API + concurrency harness (`care-sync-server` `phase8-server-test.mjs`) — **93/93 checks passed** (details in server `PROGRESS.md`), including duplicate/concurrent prescription issuance and review submission, RBAC/ownership boundaries, print/download authorization, hidden-review exclusion and rating recomputation, and Phase 1–7 smoke endpoints.
- Test cleanup removed only temporary Phase 8 users/providers/slots/appointments/prescriptions/reviews; pre-existing records untouched (verified 0 leftover Phase 8 records). No Git commits or pushes performed; client `.env` unchanged (only `NEXT_PUBLIC_API_URL`), no secrets exposed.

### Phase 7
- `npm run lint` — passed (0 errors, 0 warnings).
- `npx tsc --noEmit` — passed.
- `npm run build` — passed; routes include new protected result pages `/payments/success`, `/payments/cancel`, `/payments/failure` alongside existing routes.
- Headless Chrome (CDP) + live API end-to-end UI test (`phase7-client-test.mjs`) — **27/27 checks passed** using Stripe test-mode Checkout Sessions and signed test webhook events (no real charges), covering:
  - patient appointments page shows payment status badges (`Paid`, `Unpaid`, `Expired`), paid appointment confirmed message with no Pay now button, unpaid countdown `Pay within MM:SS` that ticks down, expired appointment automatic-cancellation/slot-release message with no Pay now button, failed attempt payable with retry available before deadline; no horizontal overflow;
  - clicking `Pay now` sends only `{ appointmentId }` to `POST /api/v1/payments/checkout` and redirects the browser to the Stripe hosted Checkout URL (`https://checkout.stripe.com/...`);
  - Payment history lists transaction code, appointment reference, `$900.00` amount, statuses, failure reason, pagination; Receipt button only on verified paid row; clicking triggers authenticated `/payments/:id/receipt` download with success toast;
  - `/payments/success?session_id=...` for verified paid transaction shows `Payment confirmed`, appointment reference, amount, `Download receipt`, `Back to my appointments`; for unverified/unpaid session shows `Waiting for Stripe confirmation` + `Refresh status` and never confirms paid; without session id shows `Payment reference missing` and never confirms paid;
  - `/payments/cancel?session_id=...` shows `Checkout cancelled` / `Payment was not completed`, appointment remains unpaid, no confirmed state;
  - `/payments/failure?session_id=...` shows failed details/failure reason and appointment reference, never marks paid;
  - admin `/admin?tab=transactions` lists transactions with patient name/email, provider, amount and statuses; nav link active; search/status/date filter inputs present; status filter narrows to paid; search by transaction code returns one result; read-only detail dialog shows read-only notice, `cannot manually mark a payment as successful`, Stripe Checkout Session ref, amount, failed timestamp, deadline, failure reason, and exposes only Close buttons (no status-changing action); no horizontal overflow.
- Backend API + concurrency harness (`care-sync-server` `phase7-server-test.mjs`) — **88/88 checks passed** (details in server `PROGRESS.md`), including 15-minute deadline/expiry worker, slot release, delayed webhook/expiry races and duplicate checkout concurrency.
- Test cleanup removed only temporary Phase 7 users/provider/slots/appointments/transactions/events; pre-existing records untouched. No Git commits or pushes performed; client `.env` unchanged (only `NEXT_PUBLIC_API_URL`), no Stripe secrets or credentials exposed to the client bundle.

### Phase 6
- **Google OAuth social login** — headless Chrome CDP test (`google-oauth-client-test.mjs`): **16/16 checks passed**, covering login/register Google buttons enabled when server reports Google configured, OAuth cancellation/error mapping (`access_denied`, state expiry) without echoing raw `error_description`, URL cleanup preserving `next`, safe `next` enforcement (protocol-relative `//evil.example.com` falls back to `/dashboard`), social sign-in request uses `provider: "google"` with `callbackURL` + `errorCallbackURL` preserving `next`, and generated Google authorize URL includes the configured client id, PKCE `S256`, `email profile openid` scope, and `redirect_uri=http://localhost:5000/api/auth/callback/google`.
  - Note: Google Cloud Console still returns `redirect_uri_mismatch` for the live authorization request until `http://localhost:5000/api/auth/callback/google` is added under Authorized redirect URIs for the web client; the consent/callback round-trip requires that console setting (code side is verified).
- `npm run lint` — passed (0 errors, 0 warnings).
- `npx tsc --noEmit` — passed.
- `npm run build` — passed; routes generated include `/appointments`, `/operator/slots`, `/operator/appointments`, `/admin?tab=appointments` (same `/admin` route) alongside existing public/auth/protected routes.
- Headless Chrome (CDP) + live API end-to-end UI smoke test (`phase6-client-test.mjs`) — **39/39 checks passed**, covering:
  - public doctor detail renders live booking card/date strip/slots with real time/fee/mode, no disabled “coming later” CTA, guest booking dialog prompts sign-in, no horizontal overflow desktop;
  - patient sign-in + UI booking succeeds with appointment code, persists a pending appointment for the session patient, and refreshes the booked slot to unavailable publicly;
  - patient appointments page lists own appointments with code/doctor/department/fee/status, active sidebar link, detail dialog with status history; cancellation via confirmation dialog persists `cancelled` and releases the slot for rebooking; mobile no horizontal overflow;
  - operator slot manager lists real statuses, active sidebar link, bulk dialog preview, create/edit/block/delete flows persist correctly via UI;
  - operator appointment queue shows own patient summary, active sidebar link, debounced code search, valid `pending→confirmed→in-progress→completed` transitions, no invalid actions on completed appointments, cancellation with reason releases slot, detail history dialog;
  - admin appointments tab lists platform appointments, active sidebar link, status filter and code/provider filters, detail dialog with status history and no payment data;
  - existing public doctors directory still renders; test cleanup removed only temporary users/providers/slots/appointments, leaving pre-existing records untouched.
- Backend API + concurrency harness (`care-sync-server` `phase6-server-test.mjs`) — 92/92 checks passed (details in server `PROGRESS.md`), including simultaneous booking exactly one success/one `409`.
- No Git commits or pushes performed; client `.env` unchanged (only `NEXT_PUBLIC_API_URL`), no secrets printed/committed.

### Global Image Upload System
- `npm run lint` — passed (0 errors, 0 warnings).
- `npx tsc --noEmit` — passed.
- `npm run build` — passed; routes unchanged.
- Server `npm run typecheck` — passed; `npm run build` — passed.
- Headless Chrome (CDP) + live API end-to-end test (`image-upload-test.mjs`) — **36/36 checks passed**, covering:
  - ImgBB configuration: `.env.example` documents `IMGBB_API_KEY`, local server key non-empty (value never printed).
  - Upload security/validation: unauthenticated `POST /api/v1/uploads/image` returns `401`; unsupported image payload returns `400`.
  - Real ImgBB uploads succeed (`201`, https URLs, distinct URLs for different images) and uploaded URL persists to user `image` via `POST /api/auth/update-user` and `/api/v1/auth/me`.
  - Server provider enforcement: create without image rejected (`400`); create with uploaded image succeeds; PATCH replaces image in DB; clearing image then `POST /operator/profile/submit` rejected (`400` with image message).
  - Registration form: file input present, no manual image URL input/placeholder/fallback text; local preview shown before upload; patient signup with photo uploads and persists real ImgBB URL; Doctor/Clinic signup with photo uploads and persists real ImgBB URL with `operator` role and `pending` approval.
  - Dashboard: account card has avatar uploader and no URL input; upload replaces existing photo and updates preview; second upload replaces again; remove photo clears DB `image`.
  - Provider profile UI: file input present, no manual image URL input/placeholder; missing required image blocks save and no provider record is created; unsupported file type shows clear error; simulated failed upload shows error state with no URL fallback; successful upload shows preview and creates provider with ImgBB URL; replacing via upload updates DB image.
  - Public site still loads after changes.
- Test cleanup removed only the 3 temporary test users and their providers/sessions/accounts; existing user records (3 pre-existing accounts plus the user-added clinic account/provider) and seeded departments were left untouched.
- No Git commits or pushes performed; client `.env` unchanged (only `NEXT_PUBLIC_API_URL`), no secrets printed/committed.

### Dashboard Layout & ImgBB Configuration
- `npm run lint` — passed (0 errors, 0 warnings).
- `npx tsc --noEmit` — passed.
- `npm run build` — passed; routes unchanged: `/`, `/login`, `/register`, `/dashboard`, `/operator`, `/operator/profile`, `/admin`, `/doctors`, `/doctors/[id]`, `/clinics`, `/clinics/[id]`, `/departments`.
- Headless Chrome (CDP) end-to-end UI smoke test (`dashboard-layout-test.mjs`) — 46/46 checks passed, covering:
  - public pages `/`, `/doctors`, `/clinics`, `/departments` keep public header/footer and show no dashboard sidebar;
  - unauthenticated `/dashboard`, `/operator`, `/operator/profile`, `/admin` redirect to `/login`;
  - patient, operator and admin login show the correct role-specific sidebar routes only, active-item highlighting, topbar page title, hidden public header/footer, and working account-menu logout to `/login`;
  - patient Profile & Account and operator Profile Management highlight the dashboard account section; Find Doctors opens the public directory with public chrome;
  - admin sidebar and console tabs stay synced via `?tab=providers|departments|operators`, including `/admin` default and tab-click updating sidebar active state;
  - mobile 390px and tablet 820px have no horizontal overflow, drawer opens/closes correctly; desktop 1440px sidebar layout works;
  - ImgBB status: `.env.example` documents `IMGBB_API_KEY`, local key non-empty, authenticated `/api/v1/uploads/status` returns `200 configured=true`, unauthenticated returns `401`.
- Smoke test cleanup removed only the 3 temporary test users; existing accounts and records were not deleted or reset. Remaining DB state: 3 pre-existing users, 6 seeded departments, and 1 provider record owned by the existing `doctor@gmail.com` account (left untouched).
- Client `.env` unchanged (only `NEXT_PUBLIC_API_URL`); no secrets printed/committed; no Git commits or pushes performed for this task.

### Phase 5
- `npm run lint` — passed (0 errors, 0 warnings).
- `npx tsc --noEmit` — passed.
- `npm run build` — passed; routes generated include `/`, `/login`, `/register`, `/dashboard`, `/operator`, `/operator/profile`, `/admin`, `/doctors`, `/doctors/[id]`, `/clinics`, `/clinics/[id]`, `/departments`.
- HTTP route smoke checks returned `200`: `/`, `/doctors`, `/clinics`, `/departments`, `/doctors/nonexistent-id`, `/clinics/nonexistent-id`.
- Headless Chrome (CDP) end-to-end UI smoke test against live client (3000) + server (5000) with temporary API-created fixtures: all UI checks passed, covering:
  - homepage live featured specialists/active departments and removal of invented mock data;
  - doctor directory listing, filters/sort/search URL sync, department query filter, fee ascending order, desktop and mobile no-horizontal-overflow;
  - doctor detail credentials/fee/location/clinic, disabled booking CTA with later-phase note, hidden private license/documents, missing doctor not-found state;
  - clinic directory/detail with associated doctor and departments, missing clinic not-found state;
  - departments page seeded departments and real backend counts;
  - unauthenticated `/operator/profile` redirect to `/login`;
  - operator profile approved status/history, locked provider type, clinic affiliation, image upload fallback note, save persisting non-sensitive edit without resetting approval; fresh operator create -> pending; rejected operator sees reason and resubmits -> pending;
  - admin tabs, provider review dialog with license/document links, reject with reason persisting, department create/deactivate/activate/delete via UI, operator accounts tab preserved.
- Smoke test cleanup removed only the temporary test users/providers/sessions/accounts/departments; remaining DB state: 3 pre-existing users, 0 providers, 6 seeded departments.
- Client `.env` still contains only `NEXT_PUBLIC_API_URL`; dev servers on ports 3000/5000 left running.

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

### Phase 10 Final Verification
- `npm run lint` — passed (0 errors, 0 warnings).
- `npx tsc --noEmit` — passed.
- Live server environment — `GEMINI_API_KEY` was present and the existing default model configuration loaded; no `.env` values or secrets were printed or modified.
- Live Gemini API request — passed; the authenticated patient request returned a plain-text, non-emergency reply with the medical disclaimer and real active-department recommendations.
- Signed-in patient browser flow — passed:
  - temporary patient signup and `/ai-health-assistant` access;
  - normal Gemini-backed send and assistant response;
  - bounded conversation history included in the follow-up request with at most 6 history messages;
  - forced network failure exposed the Retry control and Retry succeeded after the route was restored;
  - a persistent skin-rash question returned Dermatology/General Medicine department cards and the real approved, active Dr. Rahim doctor card;
  - crushing chest pain/cannot-breathe emergency input returned the fixed emergency guidance, emergency badge and no care recommendations.
- Temporary verification users, accounts and sessions were cleaned up; no project data was retained by the temporary browser/API accounts.
- No Phase 10 source bug required a fix; no new test file or refactor was added.

### Global Error Handling & User-Friendly UI
- `npm run lint` — passed (0 errors, 0 warnings).
- `npx tsc --noEmit` — passed.
- Added a custom branded root `app/not-found.tsx` for invalid routes, with CareSync branding and links to Home and Find Specialists.
- Added global and route-level Next.js fallbacks:
  - `app/error.tsx` provides a friendly retry and home action.
  - `app/global-error.tsx` provides a safe standalone fallback with retry and imports global styles.
  - `app/loading.tsx` provides an app-level branded loading fallback.
- Reused existing `LoadingState`, `ErrorState`, `EmptyState`, page skeletons and retry controls across data-heavy features.
- API 401 responses now trigger a centralized protected-layout session-expired redirect to `/login?reason=session_expired&next=...`; the login screen displays a friendly session-ended message.
- Network failures and API errors continue to use user-safe messages and Retry controls rather than raw exception text.
- Live browser checks passed for invalid-route custom 404 rendering, AI network-disconnection Retry recovery, and session-expired login messaging.
- Temporary verification accounts and auth records were cleaned up.
- Known limitation: route-level `error.tsx` boundaries handle route rendering failures; server/API failures remain handled explicitly by existing data components and the centralized API envelope.

## Pending tasks

- Phase 10 implementation and prior live verification are complete. Phase 11 Milestones 1, 3, and 5 are documented in this checkout; no Milestone 4 CI workflow is present. No further milestone was started during this task.
- Pre-Phase 10 correction limitations: operator payment details are informational only and show the appointment consultation fee in the server-configured `PAYMENT_CURRENCY` (`usd`); payment statuses are limited to backend `unpaid`/`paid`/`failed`/`expired` (no `pending` state); payment info still requires an existing appointment and never gates status transitions.
- Phase 9 limitations: date filters and displayed windows are UTC-only (no local timezone selector); custom ranges are capped at 366 inclusive days; admin snapshot metrics (users/providers/verification) are all-time and not date-filtered; charts are lightweight custom SVG bar charts (no line/pie charts, tooltips or chart library); no CSV/PDF export or scheduled reports; appointment, revenue and review metrics use distinct server date bases (`startAt`, paid `paidAt`, visible review `createdAt`), which the UI labels explicitly; operator analytics requires an approved active provider profile.
- Phase 8 limitations: prescriptions are immutable once issued (no edit/void/refill endpoint); print/download documents are self-contained HTML (browser print dialog or HTML file download, no PDF generation); reviews can be edited repeatedly (`editedAt` updated) and keep their moderation visibility; reviews are only accepted for completed appointments with doctor providers (clinic appointments are not review-eligible); rating summary is recomputed synchronously on each review mutation with a per-provider revision guard (no scheduled re-aggregation job).
- Phase 7 production setup (server-side): Stripe webhook endpoint registration, `STRIPE_SECRET_KEY`/`STRIPE_WEBHOOK_SECRET` and success/cancel URL env vars live in the Express server repo; client needs no Stripe key because hosted Checkout is used. If a future client-side Stripe integration is added, only a publishable key belongs in `NEXT_PUBLIC_*` env.
- Google OAuth (server side): real credentials are configured in server `.env` and the client enables Google buttons; add `http://localhost:5000/api/auth/callback/google` (exact match) to Authorized redirect URIs in Google Cloud Console for local dev, then complete an interactive Google consent/callback test end-to-end.
- Local server `IMGBB_API_KEY` is configured (upload status reports `configured: true` after server restart); production uploads require the key in the server Vercel project's environment. Real ImgBB uploads were exercised during the global image upload verification; if uploads are unconfigured, image forms show an unavailable error and block required provider image submission (no URL fallback).
- Motion/Framer Motion is still not installed; Phase 4/5/7 animations use lightweight CSS keyframes/utilities. Add Motion only if a later phase needs advanced orchestration.
- No automated client test suite or checked-in CI workflow is configured. Vercel project settings were not changed; the existing production API URL and server-side CORS integration were verified live.

## Known issues

- Local Windows Smart App Control blocks native Next/Turbopack binaries (`An Application Control policy has blocked this file`), so plain `npm run dev`/`npm run build` cannot run on this machine. Use `--webpack` with `NEXT_TEST_WASM=1` and `NEXT_TEST_WASM_DIR=<repo>/node_modules/@next/swc-wasm-nodejs` after installing `@next/swc-wasm-nodejs@16.5.3` with `npm install --no-save` (reinstall if `npm install` prunes it). This is an environment limitation only; the PostCSS Tailwind pipeline supports both Turbopack and webpack on unblocked machines.
- Google login/signup buttons are enabled locally (server reports `google: true` with real `.env` credentials; restart the server after changing `.env`). Google Cloud Console currently returns `redirect_uri_mismatch` until `http://localhost:5000/api/auth/callback/google` is registered under Authorized redirect URIs; full interactive consent/callback needs that console setting.
- ImgBB uploads are configured locally (server `.env` has a non-empty `IMGBB_API_KEY`; `GET /api/v1/uploads/status` reports `configured: true` after restart). If the key is removed or the server is not restarted after changing `.env`, uploads return `503` with an unavailable message; image forms show the upload error inline and there is no manual URL fallback. Optional signup photo failures leave the account created and offer a retry on the success screen.
- Public doctor/clinic pages depend on the Express API at `NEXT_PUBLIC_API_URL`; if the API is down they show error states with retry.
- Protected pages are guarded client-side for UX; Express JWT/RBAC checks remain the security boundary. Do not rely on the Next.js layout guard alone for authorization.
- Access tokens are short-lived (15 minutes) and cached in memory; on page reload the client re-fetches `/api/auth/token` using the HttpOnly session cookie. If the session is signed out or expired, the token endpoint returns `401` and the user is redirected by the protected layout.
- Profile and signup images are selected as files only and uploaded through the authenticated server ImgBB endpoint; the returned URL is stored internally in Better Auth user `image` / provider `image`. No user-facing manual image URL inputs remain; provider profile image is required before saving/submitting.
- A browser-extension-injected attribute (`cz-shortcut-listen`) can produce a dev-only hydration warning; this is environmental, not application code.
- No automated test suite exists yet; verification is lint + typecheck + build + runtime smoke checks (including ad-hoc headless Chrome UI smoke tests for Phases 4–8).
- Phase 9 analytics UI depends on the Express API; while requests are pending it shows skeleton loading states, and API errors (e.g. pending operator `403`) show an inline error state with retry. Metrics are read-only and server-computed; the client never derives revenue from raw transactions or shows hidden reviews. All analytics date filters are UTC and admin snapshot counts are intentionally unaffected by the selected range. Refresh is event-driven (focus/visibility, bfcache pageshow, route re-entry, manual Refresh or filter change) and throttled to 1s, not real-time polling: an already-focused tab will not auto-update until one of those triggers occurs.
- Phase 8 prescription/review UI depends on the Express API: prescription print opens a browser print window (fallback downloads the HTML document if popups are blocked) and download saves the server-generated HTML attachment; both require an authenticated session. Public doctor rating/reviews show honest loading/empty/error states and only visible reviews from the backend.
- Review eligibility and moderation are server-enforced: the UI only shows `Write review` for completed doctor appointments and reflects `appointment.review` / `isVisible` from the server; hidden reviews remain hidden after patient edits until an admin restores them.
- Phase 6 booking UI depends on the Express API for availability/booking; if the API is down, the booking card shows an error state with retry. Public availability is requested for today..+29 days in 10-day windows (server cap 31 days).
- Phase 7 payment UI depends on the Express API and Stripe-hosted Checkout: if Stripe Checkout is unreachable or blocked, `Pay now` shows an error toast; if the API is down, payment status/history/result pages show error states with retry. Hosted Stripe Checkout completion was not performed inside the headless test (browser navigation to `checkout.stripe.com` is asserted; test-mode card completion `4242 4242 4242 4242` is manual). Result pages never mark a payment paid from URL parameters; they rely on backend verification and polling.
- Payment result pages poll up to 8 times (4s interval) while the backend reports `unpaid`; delayed webhooks beyond that require manual `Refresh status` or checking My appointments/Payment history later. Receipts are HTML downloads available only for backend-verified paid transactions.

## Important architectural decisions

- Client and server stay completely separate repositories; no monorepo.
- Express backend owns authentication (Better Auth + MongoDB + JWT plugin); the Next.js client contains no auth server code and no database access.
- Client uses a single Better Auth client SDK instance configured with `NEXT_PUBLIC_API_URL`; auth endpoints live at `${NEXT_PUBLIC_API_URL}/api/auth/*`.
- Session cookie is HttpOnly and managed by Better Auth on the API domain; the client requests a short-lived JWT from `/api/auth/token` and sends it as `Authorization: Bearer <jwt>` to `/api/v1/*`.
- Client never stores JWTs in localStorage; token cache is in memory and refreshed on demand/401.
- Registration exposes only Patient and Doctor/Clinic options; the server assigns `user` or `operator` (pending approval) and rejects public admin signup.
- Role-aware navigation/pages: `/dashboard` for all authenticated users, `/operator` for operators, `/admin` for admins.
- Phase 4 brand system: teal/ink/mint/coral OKLCH palette, warm mint-ivory background, Plus Jakarta Sans + Instrument Serif + JetBrains Mono, radius `0.875rem`, custom shadows/animations/utilities in `src/app/globals.css`; custom brand/shared components live in `src/components/brand/` and `src/components/shared/`, shadcn primitives stay in `src/components/ui/`.
- Signup sends only `name`, `email`, `password` and `accountType` (`patient` | `doctor`); never sends `role`/`approvalStatus`/image URL. After account creation, an optional selected photo is uploaded through the authenticated ImgBB endpoint and saved with `authClient.updateUser({ image })`; server assigns `user`/`operator` and pending approval.
- Base UI `Button` used with `render={<Link />}` must pass `nativeButton={false}` to avoid runtime warnings.
- No native `alert()`/`confirm()`/`prompt()`: use Sonner toasts and `ConfirmDialog`/`Dialog`.
- Phase 5 catalog data layer: public unauthenticated reads use `src/lib/public-api.ts` (`NEXT_PUBLIC_API_URL` + `/api/v1/*`), protected operator/admin calls use `apiFetch` (Bearer JWT). Catalog types live in `src/types/catalog.ts`, wrappers in `src/lib/catalog.ts`.
- Dashboard layout: `(site)` route group owns public pages/chrome, `(auth)` keeps public chrome around auth forms, and `(protected)` renders `DashboardShell` (role-specific sidebar, sticky topbar with page title/account menu, responsive drawer) after the existing session guard. Sidebar navigation reuses existing routes only; admin tab state is URL-synced via `?tab=`. Do not create placeholder dashboard pages for missing routes (e.g., patient appointments).
- ImgBB uploads are server-side only via `IMGBB_API_KEY` (never exposed in client env); `src/lib/image-upload.ts` + `ImageUploadField` handle file validation, preview, upload/replace/remove states for signup, dashboard avatar and provider profile. No manual image URL inputs or URL fallbacks are allowed in user-facing forms; the ImgBB URL is stored internally only.
- Doctor/clinic filters, sort and pagination are URL-driven (`?q=&department=&location=&minFee=&maxFee=&sort=&page=&pageSize=`) and server-side; department cards link to `/doctors?department=<slug>`. Never invent ratings, counts, or testimonials in UI; show real backend data or honest empty/loading/error states.
- Provider ownership/verification is server-enforced: operators edit only their own profile and never send owner/status fields; only admins approve/reject/suspend/reactivate via `/api/v1/admin/providers/*`. Public listings only show approved + active providers.
- Booking is implemented in Phase 6 through the public doctor detail page using live server availability/slots; there are no hardcoded or fake slots. Guests are routed to sign in/create an account with a safe return path; only patient (`user`) accounts can book; fees/modes are always server-derived.
- Slot/appointment UI uses wall-clock date-only helpers (`parseDateOnly`/`formatDateOnly`) to avoid UTC date shifts; page sizes stay within the server cap (`pageSize` max 24).
- Operator slot management is gated by the operator's own provider profile (`verificationStatus === "approved"` and `isActive`); server-side ownership/RBAC remains authoritative and the UI only shows server-provided edit/block/delete capabilities.
- Appointment status actions in the operator queue mirror the server transition rules and are hidden when invalid; cancellations use `ConfirmDialog`/dialog + toast, never native `alert`/`confirm`.
- Admin appointment oversight is read-only with minimal sensitive data; no payments/analytics were added in Phase 6.
- Phase 7 payments UI: hosted Stripe Checkout is opened only from a backend-created Checkout Session URL returned by `POST /api/v1/payments/checkout`; the client sends only `{ appointmentId }` and never computes/sends amounts or marks anything paid. Appointment payment status, deadline, `canPay` and payment history come from the server; `Pay within MM:SS` counts down to server `paymentDeadline` and disables payment after deadline. Result pages (`/payments/success`, `/cancel`, `/failure`) verify status via `GET /api/v1/payments/checkout-sessions/:sessionId` and treat URL params only as a session reference, never as proof of payment. Receipt downloads use authenticated fetch with Bearer token. Admin Transaction Audit is read-only and has no UI/API action to change payment status.
- Phase 8 prescriptions & reviews UI: the client never sends patient/doctor IDs for prescriptions or reviews — only the appointment ID (prescription issuance is keyed by the appointment route param; reviews send `appointmentId` + rating/comment). Prescription eligibility, duplicate prevention, ownership and print/download access are enforced server-side; the UI mirrors server-provided `appointment.prescription` / `appointment.review` link summaries to decide which actions to show. Prescription print/download use authenticated fetch with Bearer token (401 refresh); print opens a self-contained HTML window and triggers the browser print dialog, download saves the server attachment filename. Public doctor profile/directory ratings and reviews are real backend data only (no fabricated ratings/testimonials); reviews show anonymized reviewer names from the server. Admin review moderation supports hide/restore with optional reason only; hidden reviews are excluded from public lists and ratings by the server.
- Phase 8 review dialog uses a local accessible star input (`role="radiogroup"`/`role="radio"`) and validates 1–5 rating client-side before calling the API; server validation remains authoritative. Shared dialogs/toasts replace native `alert`/`confirm`/`prompt`.
- Phase 9 analytics UI: operator `/operator/analytics` and admin `/admin?tab=analytics` are read-only views over the server analytics endpoints; the client sends only validated range presets/`from`/`to` and admin provider filters (never provider/owner IDs), and renders the server's `range`, `dateBasis`, zero-filled trends, snapshot metrics and verification counts as provided. Date filter presets are Today / Last 7 days / Last 30 days / This month / This year / Custom range; custom dates are validated client-side (both dates required, `YYYY-MM-DD`, end ≥ start, ≤366 days) to match server rules, with server validation still authoritative. Charts use dependency-free inline SVG (`role="img"`) instead of adding a chart library, and date-basis differences (appointment `startAt`, paid transaction `paidAt`, visible review `createdAt`, UTC) and all-time admin snapshot metrics are labeled in the UI.
- React lint rule `react-hooks/set-state-in-effect` is enabled; avoid synchronous setState in effect bodies (derive loading from loaded request keys, guard render-time sync, update state in async callbacks).
- Use Next.js App Router with Tailwind CSS v4 + shadcn (`base-nova`, `@base-ui/react`, `cn` package), Lucide, and CSS animations (Motion not installed yet).
- Payments: Stripe Checkout + backend-verified webhooks only; never SSLCommerz; never trust client payment success. Client requires no Stripe keys; no secrets in client env or bundles.
- AI calls go through backend only; API keys never exposed to client.
- Deployment: Vercel for client and server, MongoDB Atlas for database.
- Env vars: only `NEXT_PUBLIC_API_URL` in client `.env` (no secrets). Server secrets stay in `../care-sync-server/.env`. Never print or commit secret values.

## Next recommended task

Phase 11 Milestone 5 security review and available QA are complete. The signed-in workflows and manual production prerequisites listed above remain unverified; stop here as requested.

## Development notes for another AI coding agent

- Work only inside `care-sync-client`; the server lives in `../care-sync-server`.
- Read `AGENTS.md` first; preserve its Next.js auto-managed blocks.
- Scripts: `npm run dev`, `npm run build`, `npm run start`, `npm run lint`, `npx tsc --noEmit` (no tests or lint:fix).
- Check `git status` before editing; there may be uncommitted user changes. For each meaningful milestone: verify, review `git status`/staged diff, conventional commit, push to `origin main`, and confirm push status; never force-push.
- Never expose `.env` contents or secrets.
- Do not re-add Next.js auth routes or server-side Better Auth config; authentication belongs to the Express server.
- Use `apiFetch` from `src/lib/api.ts` for protected API calls; do not store tokens in localStorage.
- Follow the modular backend API contract; avoid client-side direct MongoDB access.
- Update this file as phases complete; do not overwrite history blindly.
- Keep commits milestone-based with conventional messages; never commit `.env`, secrets, or unrelated changes; inspect `git status`/staged diff before committing; push each milestone to `origin main` and verify the push.
