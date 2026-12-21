# 🩺 CareSync Client — Healthcare Appointment & Provider Discovery Platform

CareSync Client is the Next.js web application for CareSync, a healthcare platform that connects patients with verified doctors and clinics. Patients can discover providers, book appointments, complete Stripe payments, view prescriptions and reviews, and use a patient-only AI Health Assistant. Doctors and clinics manage their professional profiles, availability, appointments, prescriptions, and analytics, while administrators verify providers and oversee platform operations.

This repository contains **only the web client**. Authentication, authorization, data storage, payments, image hosting, and AI calls are owned by the separately maintained [CareSync Server](https://github.com/HridoyAhmedRafi/care-sync-server).

## 🌐 Live Application

**URL:** [https://care-sync-client-tawny.vercel.app](https://care-sync-client-tawny.vercel.app)

## 📦 Repositories

| Repository | Link |
| --- | --- |
| 🖥️ Client Repository | [https://github.com/HridoyAhmedRafi/care-sync-client](https://github.com/HridoyAhmedRafi/care-sync-client) |
| ⚙️ Server Repository | [https://github.com/HridoyAhmedRafi/care-sync-server](https://github.com/HridoyAhmedRafi/care-sync-server) |

## 🔐 Demo Credentials

> The Demo Credentials section contains placeholders only. Replace the placeholders below with the actual demo account credentials before use; no credentials are generated or committed by default.

### Admin
- Email: `[Add Admin Email]`
- Password: `[Add Admin Password]`

### Operator
- Email: `[Add Operator Email]`
- Password: `[Add Operator Password]`

### Patient
- Email: `[Add Patient Email]`
- Password: `[Add Patient Password]`

## ✨ Features

### 🔍 Public Discovery & Site

- **🏠 Homepage** — hero search, dynamic Featured Specialists (up to 6 verified doctors, rating-first), department cards, platform highlights, how-it-works steps, and clearly labeled illustrative demo metrics and testimonials.
- **👨‍⚕️ Doctor directory** — search and filter verified doctors by department, location, fee range, and sort order, with pagination and profile pages.
- **🏥 Clinic directory** — browse verified clinics, filter listings, and view clinic profiles with associated doctors.
- **🗂️ Departments** — explore active medical departments and their available doctors and clinics.
- **📅 Doctor availability** — view published slots and book an available appointment slot from a doctor profile.
- **ℹ️ Public pages** — About, Contact/support form, and the AI Health Assistant information page.
- **🌓 Experience** — responsive layout, light/dark/system theme, branded loading, empty, error, and not-found states, and accessible UI primitives.

### 👤 Patient Features (`user`)

- **🔐 Account access** — email/password registration and sign-in with optional Google OAuth when enabled on the server.
- **📊 Patient dashboard** — overview of appointment statuses, upcoming visits, prescriptions, and payment totals.
- **📅 Appointment management** — view upcoming and past appointments, cancel eligible bookings, and pay unpaid appointments.
- **💳 Payments** — Stripe-hosted Checkout, payment status verification pages, payment history, and receipt downloads.
- **💊 Prescriptions** — view prescriptions issued after consultations.
- **⭐ Reviews** — write or edit reviews for completed appointments.
- **🧾 Profile management** — update name, profile image, optional phone and bio, and private medical history.
- **🤖 AI Health Assistant** — ask general health questions and receive cautious guidance plus verified CareSync department and doctor recommendations.

### 🩺 Doctor / Clinic Features (`operator`)

- **📝 Onboarding & verification** — pending or rejected applicants can create, update, and submit their provider profile for admin review.
- **📊 Operator dashboard** — approved providers see appointment and analytics summaries.
- **🪪 Provider profile management** — manage professional details, clinic information, consultation fee, departments, and profile image.
- **🗓️ Slot management** — create single or bulk slots, edit or delete slots, and block/unblock availability.
- **📋 Appointment queue** — review patient contact details and medical context, transition appointment statuses, and issue prescriptions.
- **💊 Prescriptions** — view prescriptions issued for the operator's appointments.
- **📈 Analytics** — view provider-scoped overview metrics and trends.

### 🛡️ Admin Features (`admin`)

- **📊 Admin dashboard** — platform overview metrics and revenue analytics.
- **✅ Operator management** — review and approve or reject doctor/clinic operator applications.
- **👥 User management** — view users and update account roles.
- **🏥 Provider verification** — review provider profiles and approve, reject, suspend, or reactivate them.
- **🗂️ Department management** — create, edit, and remove departments.
- **📅 Appointment oversight** — inspect platform appointments and details.
- **🧾 Transaction audit** — inspect payment transactions with filters and detail views.
- **⭐ Review moderation** — review reported/public feedback and control review visibility.
- **👤 Profile management** — update the admin's own profile.

## 👥 User Roles & Dashboards

| Role | Signup path | Home route | Main capabilities |
| --- | --- | --- | --- |
| `user` (Patient) | Patient account type | `/dashboard/patient` | Discovery, booking, payments, prescriptions, reviews, medical history, AI Health Assistant |
| `operator` (Doctor / Clinic) | Doctor / Clinic account type, pending admin approval | `/dashboard/operator` | Provider profile onboarding, slots, appointments, prescriptions, analytics after approval |
| `admin` | Seeded or promoted server-side | `/dashboard/admin` | Verification, user/role management, departments, appointments, transactions, reviews, analytics |

Role-specific routes are protected in `src/app/(protected)/layout.tsx`:

- `/dashboard/patient`, `/appointments`, `/prescriptions`, `/payment-history`, `/payments` → patient only
- `/dashboard/operator`, `/operator` → operator only
- `/dashboard/admin`, `/admin` → admin only
- `/dashboard` and `/profile` → any authenticated role, redirected to the role home

The client guard is a user-experience layer; the Express API enforces the real security boundary.

## 🔐 Authentication & Authorization

- **Better Auth client SDK** — `src/lib/auth-client.ts` creates the single client instance with `jwtClient()` and additional user fields (`role`, `accountType`, `approvalStatus`), sending the HttpOnly session cookie with credentialed requests.
- **Server-assigned roles** — signup exposes only Patient and Doctor/Clinic account types. The server derives `role`, `accountType`, and `approvalStatus`; the client never sends or trusts a role field.
- **Short-lived API tokens** — `src/lib/api.ts` requests a JWT from `/api/auth/token`, caches it in memory only (never `localStorage`), and sends `Authorization: Bearer <jwt>` to `/api/v1/*`. On `401`, it clears the cache and retries once with a fresh token.
- **Session expiry handling** — expired sessions clear the in-memory token, sign out, and redirect to `/login` with a return path.
- **Protected layout** — waits for the Better Auth session, redirects unauthenticated visitors to `/login`, and redirects authenticated users away from routes their role cannot access.
- **Signup password policy** — at least 6 characters including one uppercase and one lowercase letter (enforced by the client form and the server).
- **Google OAuth** — optional; enabled when configured on the server. The OAuth callback is handled by the API, not by this Next.js app.
- **No client-side auth backend** — there is no Next.js auth handler, server auth configuration, or direct MongoDB access in this repository.

## 🤖 AI Health Assistant

The AI Health Assistant is implemented on the public `/ai-health-assistant` page through `HealthAssistantChat`:

- Requires a signed-in **patient** account to send messages; the server endpoint is restricted to the `user` role.
- Requests go only through the CareSync server (`POST /api/v1/ai/health-assistant`). The Gemini API key never reaches the browser.
- Chat is stateless: messages are not saved to the patient's account. The browser sends a bounded recent history (up to 6 messages, with length limits).
- Responses include cautious general guidance, a medical disclaimer, an emergency flag, and recommendations limited to real active departments and approved, active doctors from the CareSync directory.
- Emergency red-flag messages are handled server-side with an emergency reply and no provider recommendations.
- The client applies a 35-second request timeout and presents retry options for failed requests.

## 💳 Appointment Booking & Payment Workflow

1. **Discover** — browse doctors or clinics, open a doctor profile, and view published availability.
2. **Book a slot** — choose an available slot and optionally add symptoms. The server atomically claims the slot and creates an appointment.
3. **Pay online** — unpaid appointments have a 15-minute payment window. The client requests a Stripe Checkout session and redirects the patient to Stripe-hosted Checkout.
4. **Verify return pages** — `/payments/success`, `/payments/cancel`, and `/payments/failure` verify the checkout session status with the server. A browser redirect alone never marks a payment as successful.
5. **Confirmation** — Stripe webhooks processed by the server confirm or fail the transaction and update the appointment. The client polls briefly while a payment is still processing.
6. **History & receipts** — patients can review transactions in `/payment-history`, open transaction details, and download receipts.

## 🛠️ Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16.5.3 (App Router) |
| UI runtime | React 19.3.1, React Compiler |
| Language | TypeScript 5 |
| Styling | Tailwind CSS v4 via `@tailwindcss/postcss`, shadcn/ui `base-nova` style with `@base-ui/react` primitives |
| Icons & feedback | Lucide React, Sonner |
| Authentication | Better Auth client SDK (`better-auth` 1.7.30) |
| API communication | Fetch API with public and Bearer-authenticated helpers |
| Tooling | ESLint 10 (`eslint-config-next`), npm, Next.js webpack production build |
| Deployment | Vercel (standard Next.js integration) |

## 📋 Prerequisites

- Node.js 22 (the version used by the repository CI workflow)
- npm (the project uses `package-lock.json`)
- A running CareSync Server API with access to MongoDB
- Optional integrations (Google OAuth, ImgBB uploads, Stripe payments, Gemini AI) are configured on the **server** only

## 🚀 Local Setup

### 1. Clone the repositories

```bash
git clone https://github.com/HridoyAhmedRafi/care-sync-client.git
git clone https://github.com/HridoyAhmedRafi/care-sync-server.git
```

### 2. Install client dependencies

```bash
cd care-sync-client
npm ci
```

### 3. Configure environment variables

Copy the safe example file:

```bash
cp .env.example .env.local
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env.local
```

Set `NEXT_PUBLIC_API_URL` to the API base origin (for example, `http://localhost:5000`). Do not append `/api/v1` or `/api/auth`; the client adds those paths itself.

### 4. Start the CareSync Server

Follow the [server README](https://github.com/HridoyAhmedRafi/care-sync-server#readme). Ensure the server's `CLIENT_URL` includes `http://localhost:3000` so credentialed CORS and Better Auth requests are accepted.

### 5. Start the client

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 6. Create an account

- Patients can register directly through `/register`.
- Doctor/Clinic registrations create a pending operator account that requires admin approval.
- No default credentials are bundled. The [Demo Credentials](#-demo-credentials) section in this README contains placeholders for Admin, Operator, and Patient accounts that you must fill in manually with your own provisioned credentials. If admin access is needed, create or promote an admin locally with the server's `npm run seed:admin` command and your own environment values.

## 🔑 Environment Variables

Only one environment variable is read by client source:

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Yes | Public base origin of the CareSync API used for public requests, Better Auth session requests, token requests, and authenticated `/api/v1/*` calls. It is embedded in the browser bundle and must never contain a secret. Trailing slashes are stripped. |

> [!IMPORTANT]
> Never place database URIs, Better Auth secrets, Google OAuth secrets, Stripe keys, ImgBB keys, or Gemini API keys in this repository or any `NEXT_PUBLIC_*` variable. Those credentials belong on the API server.

## 📜 Available npm Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create a production build (`next build --webpack`) |
| `npm run start` | Serve the previously built application |
| `npm run lint` | Run ESLint |
| `npx tsc --noEmit` | Run TypeScript checking (not defined as an npm script) |

There is no client test script configured. The GitHub Actions workflow in `.github/workflows/ci.yml` runs TypeScript checking, ESLint, and the production build on pushes and pull requests using Node.js 22, with no secrets and no deployment step.

## 📁 Project Structure

```text
care-sync-client/
├── .github/workflows/ci.yml      # Typecheck, lint, and build CI workflow
├── .env.example                  # Safe public environment example
├── next.config.ts                # React Compiler and production auth rewrite
├── src/
│   ├── app/
│   │   ├── (site)/               # Public pages: home, doctors, clinics, departments, about, contact, AI assistant
│   │   ├── (auth)/               # Login and registration pages
│   │   ├── (protected)/          # Role-guarded dashboards, appointments, payments, prescriptions, profile
│   │   ├── layout.tsx            # Root layout, theme provider, and toaster
│   │   ├── loading.tsx           # Global loading state
│   │   ├── error.tsx             # Route error boundary
│   │   ├── global-error.tsx      # Global error boundary
│   │   └── not-found.tsx         # Branded not-found page
│   ├── components/
│   │   ├── admin/                # Admin console, approvals, reviews, transactions, users, departments
│   │   ├── ai/                   # AI Health Assistant chat UI
│   │   ├── analytics/            # Metric cards and chart components
│   │   ├── appointments/         # Patient appointment management
│   │   ├── auth/                 # Login, registration, and OAuth components
│   │   ├── brand/                # Logo and brand elements
│   │   ├── catalog/              # Doctor/clinic discovery, filters, details, booking
│   │   ├── contact/              # Contact/support form
│   │   ├── dashboard/            # Patient, operator, and admin overview components
│   │   ├── home/                 # Homepage sections and featured discovery
│   │   ├── layout/               # Site header, footer, and dashboard shell
│   │   ├── operator/             # Slots, appointment queue, prescriptions, provider profile
│   │   ├── payments/             # Payment result and patient payment history
│   │   ├── prescriptions/        # Prescription components
│   │   ├── profile/              # Shared profile management
│   │   ├── reviews/              # Review dialogs
│   │   ├── shared/               # Shared UI helpers and state components
│   │   ├── theme/                # Theme provider
│   │   └── ui/                   # Reusable shadcn/Base UI primitives
│   ├── hooks/                    # Reusable React hooks
│   ├── lib/                      # API helpers, auth client, domain modules, formatters, upload helpers
│   └── types/                    # Shared TypeScript types
├── components.json               # shadcn configuration
├── eslint.config.mjs             # ESLint flat config
└── postcss.config.mjs            # Tailwind CSS v4 PostCSS setup
```

## 🔒 Security & Configuration Notes

- **The API is the security boundary.** Route guards and role redirects in the client improve navigation but do not replace server-side JWT, role, and approval checks.
- **No tokens in persistent storage.** Access JWTs are cached in memory only and refreshed on demand; the session itself is an HttpOnly cookie owned by the API.
- **Production auth proxy.** When `VERCEL_ENV=production`, `next.config.ts` rewrites `/api/auth/*` to the API so the Better Auth session cookie is first-party on the production frontend origin. Direct `/api/v1/*` requests still go to `NEXT_PUBLIC_API_URL` with Bearer tokens.
- **Production API origin.** The deployed client uses `NEXT_PUBLIC_API_URL=https://care-sync-server-iota.vercel.app`. Set this in the Vercel project environment; it is public configuration, not a secret.
- **Trusted origins.** The server's `CLIENT_URL` and Better Auth trusted origins must include the exact client origin (`http://localhost:3000` locally, `https://care-sync-client-tawny.vercel.app` in production).
- **OAuth callbacks.** Google OAuth is configured on the API. In production the callback goes through the frontend auth proxy at `https://care-sync-client-tawny.vercel.app/api/auth/callback/google`.
- **Image uploads.** Profile images are uploaded through the authenticated API (up to 5 MiB); the ImgBB credential stays server-side.
- **Demo content.** Homepage trust metrics and testimonials are explicitly labeled illustrative demo content. The [Demo Credentials](#-demo-credentials) section contains placeholders only; no test accounts or real demo credentials are included in this repository. Actual credentials must be provisioned separately and filled in manually.
- **No secrets committed.** Keep `.env` / `.env.local` files out of version control and never expose server credentials through `NEXT_PUBLIC_*` variables.

## 🔗 Related Links

- [CareSync Server Repository](https://github.com/HridoyAhmedRafi/care-sync-server)
- [CareSync Server README](https://github.com/HridoyAhmedRafi/care-sync-server#readme)
- [Live Client Application](https://care-sync-client-tawny.vercel.app)
- [Live API](https://care-sync-server-iota.vercel.app)
