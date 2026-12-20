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
  BadgeCheck,
  Building2,
  CalendarCheck2,
  ClipboardCheck,
  Compass,
  HeartPulse,
  LockKeyhole,
  MessageSquareText,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Target,
  UsersRound,
} from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = {
  title: "About CareSync",
  description:
    "Learn about CareSync's platform vision, mission, healthcare advisory team, partner medical centers and core clinical standards.",
}

const advisoryTeam = [
  {
    role: "Clinical Advisory Lead",
    focus: "Primary care & family medicine",
    icon: Stethoscope,
  },
  {
    role: "Specialist Advisor",
    focus: "Cardiology & chronic care",
    icon: HeartPulse,
  },
  {
    role: "Specialist Advisor",
    focus: "Pediatrics & preventive care",
    icon: UsersRound,
  },
  {
    role: "Clinical Informatics Advisor",
    focus: "Digital workflows & patient safety",
    icon: ClipboardCheck,
  },
  {
    role: "Patient Experience Advisor",
    focus: "Accessibility & care navigation",
    icon: MessageSquareText,
  },
  {
    role: "Clinical Governance Advisor",
    focus: "Privacy, consent & quality improvement",
    icon: ShieldCheck,
  },
]

const partnerCenters = [
  {
    name: "Partner Medical Center Slot 01",
    type: "Multi-specialty hospital — placeholder",
    note: "Partner name, address, departments and contact details are placeholders to be confirmed.",
  },
  {
    name: "Partner Medical Center Slot 02",
    type: "Specialist clinic — placeholder",
    note: "Partner name, address, specialties and contact details are placeholders to be confirmed.",
  },
  {
    name: "Partner Medical Center Slot 03",
    type: "Diagnostic & imaging center — placeholder",
    note: "Partner name, address, services and contact details are placeholders to be confirmed.",
  },
]

const clinicalStandards = [
  {
    icon: BadgeCheck,
    title: "Verified providers before visibility",
    description:
      "Doctor and clinic accounts are reviewed by a CareSync administrator before their profiles and operator tools are unlocked.",
  },
  {
    icon: LockKeyhole,
    title: "Privacy by design",
    description:
      "Role-based access, short-lived API tokens and server-side authorization keep patient and provider data scoped to the right people.",
  },
  {
    icon: CalendarCheck2,
    title: "Continuity of care",
    description:
      "Appointments, prescriptions, reviews and payment history live in one connected record so follow-up care is easier to coordinate.",
  },
  {
    icon: ShieldCheck,
    title: "Safety-first guidance",
    description:
      "The AI Health Assistant offers cautious general guidance, never diagnoses, and surfaces emergency alerts when red-flag symptoms are detected.",
  },
  {
    icon: MessageSquareText,
    title: "Transparent feedback",
    description:
      "Patients can review completed visits, and administrators can moderate reviews to keep public feedback fair and respectful.",
  },
  {
    icon: ClipboardCheck,
    title: "Clear accountability",
    description:
      "Administrator oversight covers provider verification, appointments, transactions, departments and review moderation.",
  },
]

export default function AboutPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-border/60">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 bg-grid-soft opacity-50 [mask-image:radial-gradient(ellipse_at_top,black,transparent_72%)]" />
          <div className="absolute -top-24 -right-20 size-96 rounded-full bg-brand-mint/45 blur-3xl" />
          <div className="absolute top-1/3 -left-24 size-80 rounded-full bg-brand-sky/20 blur-3xl" />
        </div>
        <div className="relative mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <PageHeader
            eyebrow="About CareSync"
            title="Healthcare, coordinated around people"
            description="CareSync brings patients, doctors and clinics into one calm, secure workspace — designed to make care easier to find, book, manage and follow up on."
            icon={HeartPulse}
            actions={
              <>
                <Button
                  size="sm"
                  nativeButton={false}
                  render={<Link href="/doctors" />}
                >
                  Find a doctor
                  <ArrowRight />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  nativeButton={false}
                  render={<Link href="/contact" />}
                >
                  Contact us
                </Button>
              </>
            }
          />
          <div className="mt-7 flex flex-wrap gap-2">
            <Badge variant="brand" className="h-6 gap-1.5 px-2.5">
              <Sparkles className="size-3.5" />
              Connected care
            </Badge>
            <Badge variant="secondary" className="h-6">
              Role-based access
            </Badge>
            <Badge variant="secondary" className="h-6">
              Admin-verified providers
            </Badge>
          </div>
        </div>
      </section>

      <div className="mx-auto w-full max-w-7xl space-y-14 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <section aria-labelledby="vision-mission-heading" className="space-y-6">
          <div className="max-w-2xl">
            <p className="text-[11px] font-bold tracking-[0.16em] text-primary uppercase">
              Direction
            </p>
            <h2
              id="vision-mission-heading"
              className="mt-1.5 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl"
            >
              Our vision and mission
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <Card className="rounded-3xl border-primary/15 bg-gradient-to-br from-primary-soft/60 via-card to-card">
              <CardHeader>
                <span className="inline-flex size-11 items-center justify-center rounded-2xl border border-primary/15 bg-card text-primary-strong shadow-soft">
                  <Compass className="size-5" />
                </span>
                <p className="mt-2 text-[11px] font-bold tracking-[0.16em] text-primary uppercase">
                  Platform vision
                </p>
                <CardTitle className="text-2xl">Care that stays in sync</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  A connected healthcare experience where patients, doctors and
                  clinics share one calm, secure place to coordinate every step
                  of care — from the first search for a specialist to the final
                  follow-up visit.
                </p>
              </CardContent>
            </Card>

            <Card className="rounded-3xl">
              <CardHeader>
                <span className="inline-flex size-11 items-center justify-center rounded-2xl border border-primary/15 bg-gradient-to-br from-primary-soft to-accent text-primary-strong shadow-soft">
                  <Target className="size-5" />
                </span>
                <p className="mt-2 text-[11px] font-bold tracking-[0.16em] text-primary uppercase">
                  Platform mission
                </p>
                <CardTitle className="text-2xl">Care that works for everyone</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  To give patients and providers a trusted digital workspace for
                  discovering verified specialists, booking appointments,
                  managing prescriptions and staying informed — with privacy,
                  clarity and clinical safety built into every workflow.
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        <section aria-labelledby="advisory-team-heading" className="space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-[11px] font-bold tracking-[0.16em] text-primary uppercase">
                Guidance
              </p>
              <h2
                id="advisory-team-heading"
                className="mt-1.5 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl"
              >
                Healthcare advisory team
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                CareSync plans to be guided by a multidisciplinary healthcare
                advisory team. The advisory seats below are clearly marked
                placeholders; named advisors, credentials and biographies will
                be published once confirmed.
              </p>
            </div>
            <Badge variant="warning" className="h-6 shrink-0">
              Placeholder profiles
            </Badge>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {advisoryTeam.map((member) => {
              const Icon = member.icon
              return (
                <Card key={member.role} className="rounded-3xl">
                  <CardHeader>
                    <div className="flex items-start justify-between gap-2">
                      <span className="inline-flex size-10 items-center justify-center rounded-xl border border-primary/15 bg-gradient-to-br from-primary-soft to-accent text-primary-strong">
                        <Icon className="size-5" />
                      </span>
                      <Badge variant="secondary">Placeholder</Badge>
                    </div>
                    <CardTitle className="mt-2 text-base">
                      {member.role}
                    </CardTitle>
                    <CardDescription>{member.focus}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      Advisory profile placeholder — advisor name, credentials
                      and biography will be published once confirmed.
                    </p>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </section>

        <section aria-labelledby="partner-centers-heading" className="space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-[11px] font-bold tracking-[0.16em] text-primary uppercase">
                Network
              </p>
              <h2
                id="partner-centers-heading"
                className="mt-1.5 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl"
              >
                Partner medical centers
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                CareSync is designed to connect with partner medical centers.
                No real partner agreements are represented here — each card is
                a clearly marked placeholder for confirmed partner information.
              </p>
            </div>
            <Badge variant="warning" className="h-6 shrink-0">
              Placeholder listings
            </Badge>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {partnerCenters.map((center) => (
              <Card key={center.name} className="rounded-3xl">
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <span className="inline-flex size-10 items-center justify-center rounded-xl border border-primary/15 bg-gradient-to-br from-primary-soft to-accent text-primary-strong">
                      <Building2 className="size-5" />
                    </span>
                    <Badge variant="secondary">Placeholder</Badge>
                  </div>
                  <CardTitle className="mt-2 text-base">
                    {center.name}
                  </CardTitle>
                  <CardDescription>{center.type}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {center.note}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section
          aria-labelledby="clinical-standards-heading"
          className="space-y-6"
        >
          <div className="max-w-2xl">
            <p className="text-[11px] font-bold tracking-[0.16em] text-primary uppercase">
              Safety & trust
            </p>
            <h2
              id="clinical-standards-heading"
              className="mt-1.5 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl"
            >
              Core clinical standards
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              These standards describe how the CareSync platform is built to
              support safe, accountable and respectful care coordination. They
              are product and governance principles, not claims of external
              certification.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {clinicalStandards.map((standard) => {
              const Icon = standard.icon
              return (
                <div
                  key={standard.title}
                  className="rounded-3xl border border-border/70 bg-card p-5 shadow-soft"
                >
                  <span className="inline-flex size-10 items-center justify-center rounded-xl bg-primary-soft text-primary-strong">
                    <Icon className="size-5" />
                  </span>
                  <h3 className="mt-4 text-sm font-bold text-foreground">
                    {standard.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {standard.description}
                  </p>
                </div>
              )
            })}
          </div>
        </section>

        <div className="flex flex-col gap-3 rounded-3xl border border-primary/15 bg-gradient-to-br from-primary-soft/70 via-card to-card p-6 shadow-soft sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-bold text-foreground">
              Ready to find the right care?
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Browse verified doctors and clinics, or reach out to the CareSync
              team with any question.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button nativeButton={false} render={<Link href="/doctors" />}>
              Find a doctor
              <ArrowRight />
            </Button>
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href="/contact" />}
            >
              Contact &amp; support
            </Button>
          </div>
        </div>
      </div>
    </>
  )
}
