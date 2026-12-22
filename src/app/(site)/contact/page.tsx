import { ContactForm } from "@/components/contact/contact-form"
import { ContactMap } from "@/components/contact/contact-map"
import { PageHeader } from "@/components/shared/page-header"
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
  CalendarDays,
  Clock3,
  LifeBuoy,
  MapPinned,
  MessageSquareText,
  PhoneCall,
  Siren,
  Stethoscope,
} from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = {
  title: "Contact & support",
  description:
    "Contact CareSync support, view support hotline details and emergency guidance, and submit a support ticket.",
}

const EXAMPLE_PHONE = "+880 1XXX-XXXXXX (Example number)"
const EXAMPLE_HOURS = "Sat–Thu, 9:00 AM–6:00 PM (Example hours)"

const supportHotlines = [
  {
    icon: LifeBuoy,
    title: "General support hotline",
    description: "Account, profile and general CareSync questions.",
    number: EXAMPLE_PHONE,
    hours: EXAMPLE_HOURS,
  },
  {
    icon: CalendarDays,
    title: "Appointments & payments hotline",
    description: "Booking, rescheduling, refunds and payment questions.",
    number: EXAMPLE_PHONE,
    hours: EXAMPLE_HOURS,
  },
  {
    icon: Stethoscope,
    title: "Doctor & clinic onboarding hotline",
    description: "Provider verification and operator workspace support.",
    number: EXAMPLE_PHONE,
    hours: EXAMPLE_HOURS,
  },
]

export default function ContactPage() {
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
            eyebrow="Contact & support"
            title="Talk to the CareSync team"
            description="Send a message that creates a trackable support ticket, or review support hotline details and emergency guidance."
            icon={MessageSquareText}
            actions={
              <Button
                size="sm"
                nativeButton={false}
                render={<Link href="#contact-form" />}
              >
                Submit a support ticket
                <ArrowRight />
              </Button>
            }
          />
        </div>
      </section>

      <div className="mx-auto w-full max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <Card id="contact-form" className="scroll-mt-24 rounded-3xl">
            <CardHeader>
              <div className="flex items-start gap-3">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-primary/15 bg-gradient-to-br from-primary-soft to-accent text-primary-strong">
                  <MessageSquareText className="size-5" />
                </span>
                <div>
                  <CardTitle className="text-xl">Send us a message</CardTitle>
                  <CardDescription>
                    Every message creates a trackable support ticket for the
                    CareSync support queue.
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <ContactForm />
            </CardContent>
          </Card>

          <div className="space-y-5">
            <Card className="rounded-3xl border-destructive/25">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Siren className="size-4.5 text-destructive" />
                  Emergency helpline information
                </CardTitle>
                <CardDescription>
                  CareSync is not an emergency medical dispatch service.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2.5">
                <p className="text-sm leading-relaxed text-muted-foreground">
                  For a life-threatening emergency, call your local emergency
                  services number or go to the nearest emergency department
                  immediately. Do not wait for a reply through this website.
                </p>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  The support hotlines and ticket queue on this page are for
                  non-urgent account, booking and platform questions only.
                </p>
              </CardContent>
            </Card>

            <Card className="rounded-3xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <PhoneCall className="size-4.5 text-primary" />
                  Support hotlines
                </CardTitle>
                <CardDescription>
                  The phone numbers and hours below are examples only and are
                  not active support channels.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {supportHotlines.map((hotline) => {
                  const Icon = hotline.icon
                  return (
                    <div
                      key={hotline.title}
                      className="rounded-2xl border border-border/60 bg-muted/25 p-4"
                    >
                      <div className="flex items-start gap-3">
                        <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary-strong">
                          <Icon className="size-4.5" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-bold text-foreground">
                            {hotline.title}
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                            {hotline.description}
                          </p>
                          <dl className="mt-3 space-y-1 text-xs">
                            <div className="flex items-start gap-1.5">
                              <dt className="font-semibold text-foreground">
                                Phone:
                              </dt>
                              <dd className="text-muted-foreground">
                                {hotline.number}
                              </dd>
                            </div>
                            <div className="flex items-start gap-1.5">
                              <dt className="flex items-center gap-1 font-semibold text-foreground">
                                <Clock3 className="size-3.5" />
                                Hours:
                              </dt>
                              <dd className="text-muted-foreground">
                                {hotline.hours}
                              </dd>
                            </div>
                          </dl>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </CardContent>
            </Card>
          </div>
        </div>

        <Card id="location" className="scroll-mt-24 rounded-3xl">
          <CardHeader>
            <div className="flex items-start gap-3">
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-primary/15 bg-gradient-to-br from-primary-soft to-accent text-primary-strong">
                <MapPinned className="size-5" />
              </span>
              <div>
                <CardTitle className="text-xl">Service area &amp; location</CardTitle>
                <CardDescription>
                  Explore our general service area in Dhaka, Bangladesh. An
                  exact public office address has not been published, so this
                  interactive map is a regional reference rather than a street
                  address.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <ContactMap />
          </CardContent>
        </Card>

        <div className="flex flex-col gap-3 rounded-3xl border border-primary/15 bg-gradient-to-br from-primary-soft/70 via-card to-card p-6 shadow-soft sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-bold text-foreground">
              Want to know who is behind CareSync?
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Read about our vision, mission, advisory team and clinical
              standards.
            </p>
          </div>
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href="/about" />}
          >
            About CareSync
            <ArrowRight />
          </Button>
        </div>
      </div>
    </>
  )
}
