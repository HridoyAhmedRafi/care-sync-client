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

Early-stage Next.js 16 App Router app (TypeScript, Tailwind v4, shadcn `base-nova`, Better Auth + MongoDB). npm is the package manager (`package-lock.json`).

## Commands

- `npm run dev` — dev server at http://localhost:3000
- `npm run build` — production build
- `npm run start` — serve production build
- `npm run lint` — ESLint 10 flat config (`eslint.config.mjs`); no `lint:fix` script
- `npx tsc --noEmit` — typecheck; no test suite or test script exists
- Next generates typed route props (`LayoutProps<"/">`, etc.) into `.next/types`; run `npm run dev` or `npm run build` at least once before typechecking a fresh checkout, and keep the generated types rather than hand-writing prop types.

## Layout & styling

- Source lives in `src/` (`app/`, `components/`, `lib/`); `@/*` aliases to `src/*`.
- Tailwind v4 is wired through `next.config.ts` via the Turbopack loader `@tailwindcss/turbopack` for `*.css` — there is no PostCSS or `tailwind.config.*` file. Global CSS is `src/app/globals.css` (`@import "tailwindcss"`, `tw-animate-css`, `shadcn/tailwind.css`; tokens in `:root` / `.dark` / `@theme inline`).
- React Compiler is enabled (`reactCompiler: true`).
- shadcn config (`components.json`): style `base-nova`, RSC, lucide icons, aliases `@/components/ui`, `@/lib`, `@/hooks`. Generated UI components use `@base-ui/react` primitives (not Radix) and import `cn` from the `cn` npm package; `src/lib/utils.ts` only re-exports `cn` from `"cn"`. Add UI components with `npx shadcn add <name>` instead of hand-rolling.

## Auth & database

- Better Auth server config: `src/lib/auth.ts` — email/password enabled, MongoDB adapter using `process.env.MONGODB_URI`, fixed database name `care-sync-db`. User has an extra `role` field (`defaultValue: "user"`, `input: false`), so clients cannot set it during signup; set it server-side.
- Auth handler: `src/app/api/auth/[...all]/route.ts` (`toNextJsHandler(auth)`) serves all `/api/auth/*` endpoints.
- Gotcha in `src/lib/auth-client.ts`: `createAuthClient` is called twice and `signIn`/`signUp`/`useSession` are exported from the second, unconfigured client, so `baseURL` applies only to the unused `authClient`. Export them from the single configured client before using them.
- Env vars in `.env` (gitignored, `.env*` ignored): `MONGODB_URI`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`. Do not commit them.

## Docs

- Next 16.5.3 has breaking changes vs older Next versions; read the bundled docs in `node_modules/next/dist/docs/` before using framework APIs.
- `README.md` is still the default create-next-app text; treat config/scripts/code as the source of truth.
