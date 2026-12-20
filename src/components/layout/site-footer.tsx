import { Logo } from "@/components/brand/logo"
import { ShieldCheck } from "lucide-react"
import Link from "next/link"

const platformLinks = [
  { href: "/", label: "Home" },
  { href: "/#why", label: "Why CareSync" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#for-clinics", label: "For clinics" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
]

const accountLinks = [
  { href: "/login", label: "Sign in" },
  { href: "/register", label: "Create an account" },
  { href: "/dashboard", label: "Patient dashboard" },
  { href: "/operator", label: "Doctor / Clinic portal" },
]

const socialLinkClass =
  "inline-flex size-9 items-center justify-center rounded-xl border border-border/70 bg-card text-muted-foreground shadow-2xs transition-colors outline-none hover:border-primary/35 hover:bg-primary-soft hover:text-primary-strong focus-visible:ring-4 focus-visible:ring-primary/20"

function XLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
    </svg>
  )
}

function InstagramLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
    </svg>
  )
}

function LinkedInLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  )
}

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border/60 bg-card/50">
      <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div className="max-w-sm space-y-4">
            <Logo />
            <p className="text-sm leading-relaxed text-muted-foreground">
              One calm, secure place for patients, doctors and clinics to coordinate
              appointments, telehealth and follow-up care.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary-soft px-3 py-1.5 text-xs font-medium text-primary-strong">
              <ShieldCheck className="size-3.5" />
              Protected by role-based access and short-lived tokens
            </div>

            <div className="space-y-2 pt-1">
              <p className="text-xs font-bold tracking-[0.14em] text-foreground uppercase">
                Follow CareSync
              </p>
              <div className="flex items-center gap-2">
                <Link
                  href="#"
                  aria-label="CareSync on X (placeholder link — official profile not published yet)"
                  title="X — placeholder link"
                  className={socialLinkClass}
                >
                  <XLogo className="size-4" />
                </Link>
                <Link
                  href="#"
                  aria-label="CareSync on Instagram (placeholder link — official profile not published yet)"
                  title="Instagram — placeholder link"
                  className={socialLinkClass}
                >
                  <InstagramLogo className="size-4" />
                </Link>
                <Link
                  href="#"
                  aria-label="CareSync on LinkedIn (placeholder link — official profile not published yet)"
                  title="LinkedIn — placeholder link"
                  className={socialLinkClass}
                >
                  <LinkedInLogo className="size-4" />
                </Link>
              </div>
              <p className="text-[11px] leading-relaxed text-muted-foreground">
                Social links are placeholders until official CareSync profiles
                are published.
              </p>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold tracking-[0.16em] text-foreground uppercase">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5">
              {platformLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-primary-strong"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold tracking-[0.16em] text-foreground uppercase">
              Your account
            </h3>
            <ul className="mt-4 space-y-2.5">
              {accountLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-primary-strong"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="mt-8 rounded-2xl border border-border/60 bg-background/60 px-4 py-3 text-xs leading-relaxed text-muted-foreground">
          <span className="font-semibold text-foreground">
            Health disclaimer:
          </span>{" "}
          CareSync provides appointment and care-coordination tools only and
          does not provide medical advice, diagnosis, or treatment. In an
          emergency, contact your local emergency services.
        </p>

        <div className="mt-6 flex flex-col gap-3 border-t border-border/60 pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} CareSync. All rights reserved.</p>
          <p>Designed for thoughtful, connected healthcare.</p>
        </div>
      </div>
    </footer>
  )
}
