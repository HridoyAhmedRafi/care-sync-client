import { Logo } from "@/components/brand/logo"
import { cn } from "cn"
import {
  CalendarCheck2,
  HeartPulse,
  ShieldCheck,
  Sparkles,
  Video,
} from "lucide-react"
import type { ReactNode } from "react"

const defaultHighlights = [
  {
    icon: CalendarCheck2,
    title: "Scheduling without the back-and-forth",
    description: "Keep visits, reminders and follow-ups in one calm place.",
  },
  {
    icon: Video,
    title: "Telehealth-ready by default",
    description: "Meet your care team from anywhere, on any device.",
  },
  {
    icon: ShieldCheck,
    title: "Private by design",
    description: "Role-based access and short-lived tokens protect your data.",
  },
]

interface AuthShellProps {
  children: ReactNode
  badge?: string
  headline?: ReactNode
  subheadline?: string
  highlights?: typeof defaultHighlights
  panelFooter?: string
  alignPanelToForm?: boolean
}

export function AuthShell({
  children,
  badge = "Care, connected",
  headline,
  subheadline = "CareSync brings appointments, clinicians and follow-ups into one calm, secure space — so you can focus on feeling better.",
  highlights = defaultHighlights,
  panelFooter = "Trusted by patients, doctors and clinics to keep care coordinated.",
  alignPanelToForm = false,
}: AuthShellProps) {
  return (
    <section className="relative flex flex-1 overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-grid-soft opacity-50 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
        <div className="absolute -top-32 right-1/4 size-96 rounded-full bg-brand-mint/50 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 size-80 rounded-full bg-brand-sky/20 blur-3xl" />
      </div>

      <div className="relative mx-auto grid w-full max-w-7xl flex-1 gap-8 px-4 py-6 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-stretch lg:gap-12 lg:px-8 lg:py-10">
        <aside
          className={cn(
            "relative hidden min-h-[640px] flex-col justify-between overflow-hidden rounded-[2rem] bg-brand-deep p-10 text-white shadow-lift lg:flex xl:p-12",
            alignPanelToForm && "lg:col-start-1 lg:row-start-1"
          )}
        >
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <div className="absolute inset-0 bg-gradient-to-br from-brand-deep via-primary-strong to-primary dark:via-brand-deep dark:to-brand-deep" />
            <div className="absolute inset-0 bg-dots-soft opacity-20" />
            <div className="absolute -top-28 -right-24 size-96 rounded-full bg-brand-sky/30 blur-3xl" />
            <div className="absolute -bottom-32 -left-20 size-96 rounded-full bg-brand-coral/25 blur-3xl" />
            <div className="absolute top-1/3 right-10 size-40 rounded-full border border-white/10" />
            <div className="absolute top-1/3 right-16 size-28 rounded-full border border-white/10" />
          </div>

          <div className="relative flex items-center justify-between gap-4">
            <Logo variant="light" />
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-white/90 backdrop-blur-sm">
              <Sparkles className="size-3.5 text-brand-mint" />
              {badge}
            </span>
          </div>

          <div className="relative my-10 space-y-5">
            <h2 className="max-w-lg text-4xl leading-[1.08] font-extrabold tracking-tight xl:text-5xl">
              {headline ?? (
                <>
                  Healthcare that feels
                  <br />
                  <span className="font-display text-[1.12em] font-normal text-brand-mint italic">
                    effortless.
                  </span>
                </>
              )}
            </h2>
            <p className="max-w-md text-[0.95rem] leading-relaxed text-white/75">
              {subheadline}
            </p>

            <ul className="space-y-4 pt-2">
              {highlights.map((item) => {
                const Icon = item.icon
                return (
                  <li key={item.title} className="flex items-start gap-3.5">
                    <span className="mt-0.5 inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-brand-mint backdrop-blur-sm">
                      <Icon className="size-4.5" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-white">{item.title}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-white/65">
                        {item.description}
                      </p>
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>

          <div className="relative space-y-4">
            <div className="rounded-2xl border border-white/15 bg-white/10 p-4 shadow-lg backdrop-blur-md">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[11px] font-bold tracking-[0.16em] text-white/60 uppercase">
                  Care journey
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-300/15 px-2.5 py-1 text-[11px] font-medium text-emerald-100">
                  <span className="size-1.5 rounded-full bg-emerald-300" />
                  Secure session
                </span>
              </div>
              <div className="mt-3.5 flex items-center gap-3">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-mint to-brand-sky text-sm font-bold text-brand-deep">
                  AH
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-white">Dr. Amelia Hart</p>
                  <p className="truncate text-xs text-white/65">
                    Family Medicine · Follow-up visit
                  </p>
                </div>
                <div className="ml-auto text-right">
                  <p className="text-[11px] text-white/55">Next visit</p>
                  <p className="text-sm font-semibold text-white">Today, 3:30 PM</p>
                </div>
              </div>
              <div className="mt-4 flex items-center gap-1.5" aria-hidden="true">
                <span className="h-1.5 flex-1 rounded-full bg-brand-mint" />
                <span className="h-1.5 flex-1 rounded-full bg-brand-mint" />
                <span className="h-1.5 flex-1 rounded-full bg-white/20" />
              </div>
            </div>
            <p className="flex items-center gap-2 text-xs text-white/60">
              <HeartPulse className="size-3.5 text-brand-mint" />
              {panelFooter}
            </p>
          </div>
        </aside>

        <div
          className={cn(
            "flex flex-col justify-center",
            alignPanelToForm && "lg:contents"
          )}
        >
          <div className="relative mb-6 overflow-hidden rounded-3xl bg-brand-deep p-6 text-white shadow-lift lg:hidden">
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-br from-brand-deep via-primary-strong to-primary dark:via-brand-deep dark:to-brand-deep"
            />
            <div aria-hidden="true" className="absolute -top-16 -right-10 size-48 rounded-full bg-brand-sky/30 blur-3xl" />
            <div className="relative space-y-3">
              <Logo variant="light" size="sm" />
              <p className="text-2xl leading-tight font-extrabold tracking-tight">
                Healthcare that feels{" "}
                <span className="font-display text-[1.15em] font-normal text-brand-mint italic">
                  effortless.
                </span>
              </p>
              <p className="max-w-sm text-sm leading-relaxed text-white/70">
                Appointments, clinicians and follow-ups in one secure place.
              </p>
            </div>
          </div>

          <div
            className={cn(
              "mx-auto w-full max-w-md py-2 lg:py-0",
              alignPanelToForm && "lg:contents"
            )}
          >
            <div
              className={cn(
                "mx-auto w-full max-w-md",
                alignPanelToForm && "lg:col-start-2 lg:row-start-1"
              )}
            >
              {children}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export function AuthDivider({ label = "or continue with" }: { label?: string }) {
  return (
    <div className="relative flex items-center gap-3 py-0.5">
      <span className="h-px flex-1 bg-border" />
      <span className="text-xs font-medium tracking-wide text-muted-foreground">
        {label}
      </span>
      <span className="h-px flex-1 bg-border" />
    </div>
  )
}

export function AuthCard({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "rounded-3xl border border-border/70 bg-card/90 p-6 shadow-lift backdrop-blur-sm sm:p-8",
        className
      )}
    >
      {children}
    </div>
  )
}
