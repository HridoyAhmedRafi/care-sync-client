import { Logo } from "@/components/brand/logo"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck2,
  CheckCircle2,
  Circle,
  Clock3,
  HeartPulse,
  LockKeyhole,
  LogIn,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  UserRound,
  Video,
} from "lucide-react"
import Link from "next/link"

const trustItems = [
  {
    icon: UserRound,
    title: "Patients",
    description: "A simple, secure home for your care journey.",
  },
  {
    icon: Stethoscope,
    title: "Doctors & Clinics",
    description: "Apply, get verified and manage your practice.",
  },
  {
    icon: ShieldCheck,
    title: "Admin verified",
    description: "Every provider is reviewed before access unlocks.",
  },
  {
    icon: LockKeyhole,
    title: "Protected sessions",
    description: "Short-lived tokens and role-aware access controls.",
  },
]

const features = [
  {
    icon: CalendarCheck2,
    title: "One calm place for care",
    description:
      "Appointments, telehealth visits and follow-ups stay organized in a single, thoughtfully designed workspace instead of scattered messages.",
    tag: "Connected care",
  },
  {
    icon: ShieldCheck,
    title: "Verified provider network",
    description:
      "Every Doctor and Clinic account is reviewed by a CareSync administrator before operator tools are unlocked, so patients can book with confidence.",
    tag: "Trusted access",
  },
  {
    icon: HeartPulse,
    title: "Built around patients",
    description:
      "Clear status updates, accessible colors and responsive layouts make CareSync easy to use on any device — while your privacy stays protected.",
    tag: "Patient first",
  },
]

const steps = [
  {
    number: "01",
    title: "Create your account",
    description:
      "Choose Patient or Doctor / Clinic, add your details and an optional profile photo. Your role is assigned securely by our server.",
  },
  {
    number: "02",
    title: "Verify your access",
    description:
      "Patient accounts are ready instantly. Doctor and Clinic applications enter a review queue for administrator approval.",
  },
  {
    number: "03",
    title: "Step into your dashboard",
    description:
      "See your profile, role and approval status at a glance, then move into the workspace that matches your access level.",
  },
]

export default function HomePage() {
  return (
    <>
      <section className="relative overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 bg-grid-soft opacity-50 [mask-image:radial-gradient(ellipse_at_top,black,transparent_72%)]" />
          <div className="absolute -top-28 -right-24 size-[28rem] rounded-full bg-brand-mint/55 blur-3xl" />
          <div className="absolute top-1/3 -left-32 size-96 rounded-full bg-brand-sky/20 blur-3xl" />
          <div className="absolute right-1/4 bottom-0 size-72 rounded-full bg-brand-coral/10 blur-3xl" />
        </div>

        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-12 px-4 pt-14 pb-16 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:px-8 lg:pt-20 lg:pb-24">
          <div className="animate-fade-up">
            <Badge variant="brand" className="h-7 gap-1.5 px-3 text-xs">
              <Sparkles className="size-3.5" />
              Care, connected
            </Badge>

            <h1 className="mt-5 max-w-xl text-4xl leading-[1.05] font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              Healthcare that stays{" "}
              <span className="font-display text-[1.12em] font-normal text-primary italic">
                in sync.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              CareSync brings patients, doctors and clinics into one secure,
              beautifully simple platform — from your first sign-in to every
              follow-up visit.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button
                size="lg"
                className="h-12 px-6 text-base"
                nativeButton={false}
                render={<Link href="/register" />}
              >
                Create your account
                <ArrowRight />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="h-12 px-6 text-base"
                nativeButton={false}
                render={<Link href="/login" />}
              >
                <LogIn />
                Sign in
              </Button>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2.5 text-xs font-medium text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="size-4 text-primary" />
                Patient sign-up in seconds
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="size-4 text-primary" />
                Admin-verified doctors &amp; clinics
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="size-4 text-primary" />
                Google &amp; email sign-in
              </span>
            </div>
          </div>

          <div className="animate-fade-up [animation-delay:120ms]">
            <div className="relative mx-auto h-[440px] w-full max-w-[480px] sm:h-[500px] lg:max-w-none">
              <div
                aria-hidden="true"
                className="absolute inset-x-6 top-8 bottom-8 rotate-[-4deg] rounded-[2.5rem] bg-gradient-to-br from-brand-teal/15 via-primary/10 to-brand-sky/20"
              />
              <div
                aria-hidden="true"
                className="absolute inset-x-10 top-4 bottom-12 rotate-[3deg] rounded-[2.5rem] border border-primary/10 bg-card/40"
              />

              <div className="animate-float absolute top-10 left-0 z-10 w-[82%] max-w-[330px] rounded-3xl border border-border/70 bg-card/95 p-5 shadow-lift backdrop-blur-sm sm:left-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Logo showWordmark={false} href={null} size="sm" />
                    <span className="text-xs font-bold tracking-wide text-foreground uppercase">
                      Upcoming visit
                    </span>
                  </div>
                  <Badge variant="success">Confirmed</Badge>
                </div>

                <div className="mt-4 flex items-center gap-3">
                  <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-teal to-primary-strong text-sm font-bold text-white shadow-glow">
                    AH
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-foreground">
                      Dr. Amelia Hart
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      Family Medicine · Follow-up
                    </p>
                  </div>
                  <span className="ml-auto inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary-strong">
                    <Video className="size-4.5" />
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2">
                  <div className="rounded-xl bg-muted/60 px-3 py-2.5">
                    <p className="text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">
                      Date
                    </p>
                    <p className="mt-0.5 text-xs font-bold text-foreground">Today, 3:30 PM</p>
                  </div>
                  <div className="rounded-xl bg-muted/60 px-3 py-2.5">
                    <p className="text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">
                      Visit type
                    </p>
                    <p className="mt-0.5 text-xs font-bold text-foreground">Video consult</p>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between rounded-xl bg-gradient-to-r from-primary to-primary-strong px-3.5 py-2.5 text-xs font-semibold text-white">
                  <span className="inline-flex items-center gap-1.5">
                    <Video className="size-3.5" />
                    Join waiting room
                  </span>
                  <ArrowRight className="size-3.5" />
                </div>
              </div>

              <div className="animate-float-slow absolute top-0 right-0 z-20 flex items-center gap-2.5 rounded-2xl border border-border/70 bg-card/95 px-3.5 py-2.5 shadow-lift backdrop-blur-sm [animation-delay:1.2s]">
                <span className="inline-flex size-8 items-center justify-center rounded-xl bg-success/12 text-success">
                  <BadgeCheck className="size-4.5" />
                </span>
                <div>
                  <p className="text-xs font-bold text-foreground">Verified provider</p>
                  <p className="text-[10px] text-muted-foreground">Admin approved</p>
                </div>
              </div>

              <div className="animate-float-slow absolute bottom-6 left-2 z-20 w-[70%] max-w-[260px] rounded-2xl border border-border/70 bg-card/95 p-4 shadow-lift backdrop-blur-sm [animation-delay:0.6s] sm:left-8">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[10px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
                    Health snapshot
                  </p>
                  <HeartPulse className="size-4 text-brand-coral" />
                </div>
                <svg
                  viewBox="0 0 180 40"
                  fill="none"
                  className="mt-2 h-9 w-full text-primary"
                  aria-hidden="true"
                >
                  <path
                    d="M2 24h28l8-14 12 26 10-20 8 12 10-6h14l8-8 10 14h34l8-10 10 6h26"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray="240"
                    className="animate-draw"
                  />
                </svg>
                <div className="mt-2 flex items-center justify-between text-[11px]">
                  <span className="text-muted-foreground">
                    Heart rate <strong className="font-bold text-foreground">72 bpm</strong>
                  </span>
                  <span className="font-semibold text-success">Steady</span>
                </div>
              </div>

              <div className="animate-float absolute right-0 bottom-24 z-10 flex items-center gap-2.5 rounded-2xl border border-border/70 bg-card/95 px-3.5 py-2.5 shadow-lift backdrop-blur-sm [animation-delay:1.8s]">
                <div className="flex -space-x-2">
                  {["MC", "JR", "SK"].map((initials) => (
                    <span
                      key={initials}
                      className="inline-flex size-7 items-center justify-center rounded-full border-2 border-card bg-gradient-to-br from-brand-sky to-brand-teal text-[9px] font-bold text-white"
                    >
                      {initials}
                    </span>
                  ))}
                </div>
                <div>
                  <p className="text-xs font-bold text-foreground">Care team</p>
                  <p className="text-[10px] text-muted-foreground">3 specialists ready</p>
                </div>
              </div>

              <span
                aria-hidden="true"
                className="absolute top-1/2 right-10 size-24 rounded-full border border-primary/15"
              />
              <span
                aria-hidden="true"
                className="absolute top-1/2 right-16 size-14 rounded-full border border-primary/20 bg-primary-soft/40"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-border/60 bg-card/50">
        <div className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-8 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          {trustItems.map((item) => {
            const Icon = item.icon
            return (
              <div key={item.title} className="flex items-start gap-3.5">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-primary/15 bg-primary-soft text-primary-strong">
                  <Icon className="size-4.5" />
                </span>
                <div>
                  <p className="text-sm font-bold text-foreground">{item.title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      <section id="why" className="scroll-mt-20 py-16 sm:py-20 lg:py-24">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-[11px] font-bold tracking-[0.18em] text-primary uppercase">
              Why CareSync
            </p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              Everything your care journey needs to feel{" "}
              <span className="font-display text-[1.1em] font-normal text-primary italic">
                connected.
              </span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Thoughtful tools for patients and providers, wrapped in a secure
              foundation you can trust from the very first visit.
            </p>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {features.map((feature, index) => {
              const Icon = feature.icon
              return (
                <Card
                  key={feature.title}
                  className="group relative overflow-hidden rounded-3xl transition-all duration-300 hover:-translate-y-1 hover:shadow-lift"
                >
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand-teal via-primary to-brand-sky opacity-70 transition-opacity group-hover:opacity-100"
                  />
                  <CardHeader className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-soft to-accent text-primary-strong shadow-soft transition-transform duration-300 group-hover:scale-105">
                        <Icon className="size-5.5" />
                      </span>
                      <Badge variant="outline" className="text-[10px]">
                        {feature.tag}
                      </Badge>
                    </div>
                    <CardTitle className="text-lg">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {feature.description}
                    </p>
                    <p className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-primary">
                      <span className="inline-flex size-5 items-center justify-center rounded-full bg-primary-soft text-[10px] font-bold">
                        {index + 1}
                      </span>
                      Built into every account
                    </p>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      </section>

      <section
        id="how-it-works"
        className="scroll-mt-20 border-y border-border/60 bg-gradient-to-b from-muted/40 to-background py-16 sm:py-20 lg:py-24"
      >
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-[11px] font-bold tracking-[0.18em] text-primary uppercase">
              How it works
            </p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              Getting started takes less than a minute
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Three clear steps from your first visit to a workspace tailored to your
              role.
            </p>
          </div>

          <div className="relative mt-12 grid gap-5 md:grid-cols-3">
            <div
              aria-hidden="true"
              className="absolute top-12 right-[16%] left-[16%] hidden border-t-2 border-dashed border-primary/20 md:block"
            />
            {steps.map((step) => (
              <div
                key={step.number}
                className="relative rounded-3xl border border-border/70 bg-card p-6 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-primary/30"
              >
                <span className="relative inline-flex size-11 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-teal to-primary-strong text-sm font-extrabold text-white shadow-glow">
                  {step.number}
                </span>
                <h3 className="mt-5 text-lg font-bold tracking-tight text-foreground">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {step.description}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button
              size="lg"
              nativeButton={false}
              render={<Link href="/register" />}
            >
              Create your free account
              <ArrowRight />
            </Button>
            <Button
              size="lg"
              variant="ghost"
              nativeButton={false}
              render={<Link href="/login" />}
            >
              I already have an account
            </Button>
          </div>
        </div>
      </section>

      <section id="for-clinics" className="scroll-mt-20 py-16 sm:py-20 lg:py-24">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-[2.5rem] bg-brand-deep p-7 text-white shadow-lift sm:p-10 lg:p-14">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
              <div className="absolute inset-0 bg-gradient-to-br from-brand-deep via-primary-strong to-primary" />
              <div className="absolute inset-0 bg-dots-soft opacity-15" />
              <div className="absolute -top-24 -right-20 size-96 rounded-full bg-brand-sky/30 blur-3xl" />
              <div className="absolute -bottom-28 -left-16 size-80 rounded-full bg-brand-coral/25 blur-3xl" />
            </div>

            <div className="relative grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
              <div>
                <Badge className="h-7 border-white/15 bg-white/10 px-3 text-xs text-white">
                  <Stethoscope className="size-3.5" />
                  For doctors &amp; clinics
                </Badge>
                <h2 className="mt-5 max-w-lg text-3xl leading-tight font-extrabold tracking-tight sm:text-4xl">
                  Run your practice with clarity from day one
                </h2>
                <p className="mt-4 max-w-lg text-sm leading-relaxed text-white/75 sm:text-base">
                  Apply for a Doctor / Clinic account and join a network where every
                  provider is verified. Your operator workspace unlocks automatically
                  once an administrator approves your application.
                </p>

                <ul className="mt-7 space-y-3.5">
                  {[
                    "Secure application reviewed by a CareSync administrator",
                    "Role-aware operator portal with clear approval status",
                    "Verified provider badge that builds patient confidence",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-3 text-sm text-white/85">
                      <CheckCircle2 className="mt-0.5 size-4.5 shrink-0 text-brand-mint" />
                      {item}
                    </li>
                  ))}
                </ul>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <Button
                    size="lg"
                    className="bg-white bg-none text-brand-deep shadow-none hover:bg-white/90 hover:brightness-100"
                    nativeButton={false}
                    render={<Link href="/register" />}
                  >
                    Apply as a Doctor / Clinic
                    <ArrowRight />
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    className="border-white/25 bg-white/5 text-white hover:border-white/40 hover:bg-white/15 hover:text-white"
                    nativeButton={false}
                    render={<Link href="/login" />}
                  >
                    Sign in to your portal
                  </Button>
                </div>
              </div>

              <div className="relative mx-auto w-full max-w-md">
                <div className="animate-float rounded-3xl border border-white/15 bg-white/10 p-5 shadow-xl backdrop-blur-md">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[11px] font-bold tracking-[0.16em] text-white/60 uppercase">
                      Application review
                    </span>
                    <Badge className="border-white/15 bg-white/10 text-white">
                      <Clock3 className="size-3" />
                      In review
                    </Badge>
                  </div>

                  <div className="mt-4 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/10 p-3.5">
                    <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-mint to-brand-sky text-sm font-bold text-brand-deep">
                      JD
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-white">
                        Dr. Jane Doe
                      </p>
                      <p className="truncate text-xs text-white/65">
                        Family Clinic · Doctor / Clinic account
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 space-y-2.5">
                    {[
                      { icon: CheckCircle2, label: "Account created", state: "Done", done: true },
                      { icon: Clock3, label: "Administrator review", state: "In progress", done: false },
                      { icon: Circle, label: "Operator access", state: "Locked", done: false },
                    ].map((row) => {
                      const Icon = row.icon
                      return (
                        <div
                          key={row.label}
                          className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5"
                        >
                          <Icon
                            className={`size-4 shrink-0 ${
                              row.done ? "text-brand-mint" : "text-white/50"
                            }`}
                          />
                          <span className="text-xs font-semibold text-white">
                            {row.label}
                          </span>
                          <span
                            className={`ml-auto text-[10px] font-bold tracking-wide uppercase ${
                              row.done
                                ? "text-brand-mint"
                                : row.state === "In progress"
                                  ? "text-amber-200"
                                  : "text-white/45"
                            }`}
                          >
                            {row.state}
                          </span>
                        </div>
                      )
                    })}
                  </div>

                  <div className="mt-4 flex items-center gap-2 rounded-xl bg-white/10 px-3.5 py-2.5 text-[11px] text-white/70">
                    <ShieldCheck className="size-3.5 shrink-0 text-brand-mint" />
                    Unapproved accounts never appear as verified providers.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="pb-20">
        <div className="mx-auto w-full max-w-4xl px-4 text-center sm:px-6">
          <div className="rounded-[2.5rem] border border-border/70 bg-card px-6 py-12 shadow-soft sm:px-12">
            <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-soft to-accent text-primary-strong shadow-soft">
              <Sparkles className="size-5.5" />
            </span>
            <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              Ready to bring your care{" "}
              <span className="font-display text-[1.1em] font-normal text-primary italic">
                in sync?
              </span>
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              Join as a patient in seconds, or apply as a Doctor / Clinic and let our
              team verify your practice.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Button
                size="lg"
                className="h-12 px-6 text-base"
                nativeButton={false}
                render={<Link href="/register" />}
              >
                Create your account
                <ArrowRight />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="h-12 px-6 text-base"
                nativeButton={false}
                render={<Link href="/login" />}
              >
                <LogIn />
                Sign in
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
