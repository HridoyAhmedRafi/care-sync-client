<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# Care Sync Client — Agent Guide

Early-stage Next.js 16 App Router app (TypeScript, Tailwind v4, shadcn `base-nova`, Better Auth client SDK talking to the Express API). npm is the package manager (`package-lock.json`).

## Commands

- `npm run dev` — dev server at http://localhost:3000
- `npm run build` — production build
- `npm run start` — serve production build
- `npm run lint` — ESLint 10 flat config (`eslint.config.mjs`); no `lint:fix` script
- `npx tsc --noEmit` — typecheck; no test suite or test script exists
- Next generates typed route props (`LayoutProps<"/">`, etc.) into `.next/types`; run `npm run dev` or `npm run build` at least once before typechecking a fresh checkout, and keep the generated types rather than hand-writing prop types.

## Layout & styling

- Source lives in `src/` (`app/`, `components/`, `lib/`); `@/*` aliases to `src/*`.
- Tailwind v4 is wired through PostCSS (`postcss.config.mjs` + `@tailwindcss/postcss`), which works with both Turbopack and webpack; there is no `tailwind.config.*` file. Global CSS is `src/app/globals.css` (`@import "tailwindcss"`, `tw-animate-css`, `shadcn/tailwind.css`; tokens in `:root` / `.dark` / `@theme inline`).
- React Compiler is enabled (`reactCompiler: true`).
- shadcn config (`components.json`): style `base-nova`, RSC, lucide icons, aliases `@/components/ui`, `@/lib`, `@/hooks`. Generated UI components use `@base-ui/react` primitives (not Radix) and import `cn` from the `cn` npm package; `src/lib/utils.ts` only re-exports `cn` from `"cn"`. Add UI components with `npx shadcn add <name>` instead of hand-rolling.

## Auth & API

- Authentication is owned by the Express server (`../care-sync-server`). There is no Next.js auth handler, server auth config, or direct MongoDB access in this client; do not re-add `src/lib/auth.ts` or `src/app/api/auth/[...all]`.
- `src/lib/auth-client.ts` is the single Better Auth client SDK instance (`createAuthClient`) pointed at `NEXT_PUBLIC_API_URL`, with `jwtClient()` and `inferAdditionalFields` for `role`, `accountType`, `approvalStatus`; `fetchOptions.credentials = "include"` sends the HttpOnly session cookie to the API.
- `src/lib/api.ts` fetches a short-lived JWT from `${NEXT_PUBLIC_API_URL}/api/auth/token` using the session cookie, caches it in memory only (never localStorage), and sends `Authorization: Bearer <jwt>` for `/api/v1/*` calls via `apiFetch`. It refreshes once on `401`.
- Signup UI exposes only Patient (`user`) and Doctor/Clinic (`operator`, pending admin approval). The server assigns roles; never send or trust a `role` field from the client.
- Protected layouts/pages: `src/app/(protected)/layout.tsx` (client session guard), `/dashboard`, `/operator`, `/admin`. API JWT/RBAC checks are the security boundary.
- Env vars in `.env` (gitignored, `.env*` ignored): only `NEXT_PUBLIC_API_URL` (e.g. `http://localhost:5000`). Never put secrets in client-side env vars; server secrets live in `../care-sync-server/.env`.

## Docs

- Next 16.5.3 has breaking changes vs older Next versions; read the bundled docs in `node_modules/next/dist/docs/` before using framework APIs.
- `README.md` documents CareSync setup and Vercel preparation; treat config/scripts/code as the source of truth.
