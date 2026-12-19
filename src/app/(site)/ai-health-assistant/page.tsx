import { PageHeader } from "@/components/shared/page-header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ArrowRight,
  Bot,
  Building2,
  CalendarCheck2,
  HeartPulse,
  LayoutGrid,
  LockKeyhole,
  MessageCircleQuestion,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Stethoscope,
} from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = {
  title: "AI Health Assistant",
  description:
    "Learn what the upcoming CareSync AI Health Assistant will offer and explore verified care options in the meantime.",
}

const plannedCapabilities = [
  {
    icon: MessageCircleQuestion,
    title: "Prepare for appointments",
    description:
      "Help you organize questions and notes so you can make the most of a consultation with your doctor or clinic.",
  },
  {
    icon: Stethoscope,
    title: "Find the right care path",
    description:
      "Guide you toward relevant departments, verified specialists and clinics based on the information you choose to share.",
  },
  {
    icon: CalendarCheck2,
    title: "Understand next steps",
    description:
      "Explain how CareSync booking, payments, prescriptions and follow-up visits fit together in plain language.",
  },
]

export default function AiHealthAssistantPage() {
  return (
    <div className="relative">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -top-24 right-0 size-96 rounded-full bg-brand-mint/40 blur-3xl" />
        <div className="absolute top-40 -left-24 size-80 rounded-full bg-brand-sky/15 blur-3xl" />
      </div>

      <div className="relative mx-auto w-full max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <PageHeader
          eyebrow="Coming soon"
          title="AI Health Assistant"
          description="A guided way to prepare for care and navigate CareSync is on the way. The assistant is not available yet, and no AI chat or diagnosis feature is active on this page."
          icon={Sparkles}
          actions={
            <>
              <Button
                variant="outline"
                size="sm"
                nativeButton={false}
                render={<Link href="/doctors" />}
              >
                <Stethoscope />
                Find a specialist
              </Button>
              <Button
                size="sm"
                nativeButton={false}
                render={<Link href="/register" />}
              >
                Create an account
                <ArrowRight />
              </Button>
            </>
          }
        />

        <section className="relative overflow-hidden rounded-[2rem] border border-primary/15 bg-gradient-to-br from-primary-soft/70 via-card to-card p-6 shadow-soft sm:p-8 lg:p-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <Badge variant="brand" className="h-7 gap-1.5 px-3 text-xs">
                <Bot className="size-3.5" />
                In development
              </Badge>
              <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                A calmer starting point for your care questions
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
                The CareSync AI Health Assistant will be a supportive guide for
                understanding your options and preparing for visits. It will not
                replace a licensed clinician, provide a diagnosis or handle
                emergencies.
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-3 rounded-2xl border border-border/70 bg-card/80 px-4 py-3 shadow-2xs">
              <span className="inline-flex size-10 items-center justify-center rounded-xl bg-primary-soft text-primary-strong">
                <HeartPulse className="size-5" />
              </span>
              <div>
                <p className="text-sm font-bold text-foreground">
                  No AI chat yet
                </p>
                <p className="text-xs text-muted-foreground">
                  This is an informational placeholder.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
            What the assistant is planned to help with
          </h2>
          <div className="mt-5 grid gap-5 md:grid-cols-3">
            {plannedCapabilities.map((capability) => {
              const Icon = capability.icon
              return (
                <Card key={capability.title} className="rounded-3xl">
                  <CardHeader className="space-y-3">
                    <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-soft to-accent text-primary-strong shadow-soft">
                      <Icon className="size-5" />
                    </span>
                    <CardTitle className="text-lg">{capability.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-sm leading-relaxed">
                      {capability.description}
                    </CardDescription>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </section>

        <div className="grid gap-5 lg:grid-cols-2">
          <Card className="rounded-3xl">
            <CardHeader>
              <div className="flex items-center gap-2.5">
                <span className="inline-flex size-10 items-center justify-center rounded-xl bg-primary-soft text-primary-strong">
                  <LockKeyhole className="size-5" />
                </span>
                <CardTitle className="text-lg">Privacy &amp; security</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 text-sm leading-relaxed text-muted-foreground">
              <p>
                When the assistant is built, AI requests will go through the
                CareSync backend only. Provider API keys will never be exposed to
                the browser.
              </p>
              <p className="flex items-start gap-2">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
                You stay in control of what you share, and the assistant will not
                change appointment, payment or prescription records on its own.
              </p>
            </CardContent>
          </Card>

          <Card className="rounded-3xl border-destructive/20">
            <CardHeader>
              <div className="flex items-center gap-2.5">
                <span className="inline-flex size-10 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
                  <ShieldAlert className="size-5" />
                </span>
                <CardTitle className="text-lg">Not for emergencies</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 text-sm leading-relaxed text-muted-foreground">
              <p>
                The AI Health Assistant is not a doctor and will not provide
                medical diagnosis or emergency care. For urgent symptoms, contact
                your local emergency services or a qualified healthcare
                professional immediately.
              </p>
              <p>
                For non-urgent care, you can already browse verified specialists
                and book an appointment through CareSync.
              </p>
            </CardContent>
          </Card>
        </div>

        <section className="rounded-3xl border border-border/70 bg-card px-6 py-8 shadow-soft sm:px-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-[11px] font-bold tracking-[0.16em] text-primary uppercase">
                Explore CareSync today
              </p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-foreground">
                Find verified care while the assistant is being built
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Search approved doctors, compare clinics and browse specialties
                from the live CareSync directory.
              </p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              <Button
                variant="outline"
                nativeButton={false}
                render={<Link href="/doctors" />}
              >
                <Stethoscope />
                Find Specialists
              </Button>
              <Button
                variant="outline"
                nativeButton={false}
                render={<Link href="/clinics" />}
              >
                <Building2 />
                Clinics
              </Button>
              <Button
                variant="outline"
                nativeButton={false}
                render={<Link href="/departments" />}
              >
                <LayoutGrid />
                Departments
              </Button>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
