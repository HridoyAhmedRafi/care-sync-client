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
