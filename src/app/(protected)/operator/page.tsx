"use client"

import { ErrorState } from "@/components/shared/error-state"
import { LoadingState } from "@/components/shared/loading-state"
import { PageHeader } from "@/components/shared/page-header"
import { ApprovalStatusBadge, RoleBadge } from "@/components/shared/status-badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { ApiClientError, apiFetch } from "@/lib/api"
import type { UserProfile } from "@/types/auth"
import { cn } from "cn"
import {
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  Circle,
  Clock3,
  Mail,
  RefreshCw,
  ShieldCheck,
  Stethoscope,
  UserRound,
  XCircle,
} from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"

interface OperatorApplicationResponse {
  user: UserProfile
}

interface OperatorDashboardResponse {
  user: UserProfile
  access: { role: string; approvalStatus: string }
}

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).slice(0, 2)
  return parts.map((part) => part[0]?.toUpperCase() ?? "").join("") || "CS"
}

function formatDate(value?: string) {
  if (!value) return "—"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "—"
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(date)
}

export default function OperatorPage() {
  const [application, setApplication] = useState<UserProfile | null>(null)
  const [dashboardUnlocked, setDashboardUnlocked] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [errorStatus, setErrorStatus] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let active = true

    const load = async () => {
      try {
        const applicationData = await apiFetch<OperatorApplicationResponse>(
          "/operator/application"
        )
        if (!active) return
        setApplication(applicationData.user)
        setError(null)

        if (applicationData.user.approvalStatus === "approved") {
          await apiFetch<OperatorDashboardResponse>("/operator/dashboard")
          if (active) setDashboardUnlocked(true)
        }
      } catch (err) {
        if (!active) return
        if (err instanceof ApiClientError) {
          setError(err.message)
          setErrorStatus(err.status)
        } else {
          setError("Unable to load operator status.")
          setErrorStatus(null)
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    void load()
    return () => {
      active = false
    }
  }, [reloadKey])

  const handleRefresh = () => {
    setLoading(true)
    setError(null)
    setErrorStatus(null)
    setDashboardUnlocked(false)
    setReloadKey((value) => value + 1)
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Doctor / Clinic"
          title="Provider application"
          icon={Stethoscope}
        />
        <LoadingState message="Checking your application status..." />
      </div>
    )
  }

  if (error || !application) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Doctor / Clinic"
          title="Provider application"
          icon={Stethoscope}
        />
        <ErrorState
          title={
            errorStatus === 403 ? "Operator area unavailable" : "Unable to load operator status"
          }
          message={error ?? "Operator status unavailable."}
          onRetry={handleRefresh}
        />
        <Button variant="outline" nativeButton={false} render={<Link href="/dashboard" />}>
          Back to dashboard
        </Button>
      </div>
    )
  }

  const status = application.approvalStatus
  const isPending = status === "pending"
  const isApproved = status === "approved"
  const isRejected = status === "rejected"

  const steps = [
    {
      title: "Application submitted",
      description: "Your operator profile was created securely.",
      state: "done" as const,
    },
    {
      title: "Administrator review",
      description: isPending
        ? "A CareSync admin is reviewing your credentials."
        : isApproved
          ? "Your credentials were reviewed and approved."
          : "Your application was reviewed and not approved.",
      state: isPending ? ("current" as const) : isRejected ? ("rejected" as const) : ("done" as const),
    },
    {
      title: "Operator access",
      description: isApproved
        ? "Your operator workspace is unlocked."
        : isRejected
          ? "Operator tools remain restricted."
          : "Unlocks automatically once approved.",
      state: isApproved ? ("done" as const) : isRejected ? ("rejected" as const) : ("locked" as const),
    },
  ]

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Doctor / Clinic"
        title="Provider application"
        description="Track your verification status and unlock operator tools once an administrator approves your account."
        icon={Stethoscope}
        actions={
          <>
            <Button
              size="sm"
              nativeButton={false}
              render={<Link href="/operator/profile" />}
            >
              <BadgeCheck />
              Provider profile
            </Button>
            <Button variant="outline" size="sm" onClick={handleRefresh}>
              <RefreshCw />
              Refresh status
            </Button>
            <Button
              variant="outline"
              size="sm"
              nativeButton={false}
              render={<Link href="/dashboard" />}
            >
              Back to dashboard
            </Button>
          </>
        }
      />

      <section
        className={cn(
          "relative overflow-hidden rounded-3xl border p-6 shadow-soft sm:p-8",
          isPending && "border-warning/30 bg-gradient-to-br from-warning/12 via-card to-card",
          isApproved && "border-success/30 bg-gradient-to-br from-success/12 via-card to-card",
          isRejected && "border-destructive/30 bg-gradient-to-br from-destructive/10 via-card to-card"
        )}
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -top-20 right-0 size-56 rounded-full bg-primary/10 blur-3xl" />
        </div>
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <span
              className={cn(
                "relative inline-flex size-14 shrink-0 items-center justify-center rounded-2xl",
                isPending && "bg-warning/18 text-warning",
                isApproved && "bg-success/15 text-success",
                isRejected && "bg-destructive/12 text-destructive"
              )}
            >
              {isPending ? <Clock3 className="size-6.5" /> : null}
              {isApproved ? <BadgeCheck className="size-6.5" /> : null}
              {isRejected ? <XCircle className="size-6.5" /> : null}
            </span>
            <div>
              <p className="text-[11px] font-bold tracking-[0.16em] text-muted-foreground uppercase">
                Application status
              </p>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-foreground">
                {isPending && "Your application is under review"}
                {isApproved && "You're approved to practice on CareSync"}
                {isRejected && "Your application was not approved"}
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
                {isPending &&
                  "Thanks for applying as a Doctor / Clinic. An administrator will review your application shortly — restricted operator features stay locked until then."}
                {isApproved &&
                  "Your Doctor / Clinic account is verified. Operator dashboard access is enabled and your provider profile can be trusted across CareSync."}
                {isRejected &&
                  "Your application was rejected, so operator tools remain restricted. You can still use your CareSync dashboard as a patient, or contact an administrator if you believe this was a mistake."}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <ApprovalStatusBadge status={status} />
                {isApproved && dashboardUnlocked ? (
                  <Badge variant="success">
                    <CheckCircle2 />
                    Operator dashboard unlocked
                  </Badge>
                ) : null}
              </div>
            </div>
          </div>
        </div>

        <div className="relative mt-7 grid gap-3 sm:grid-cols-3">
          {steps.map((step, index) => {
            const Icon =
              step.state === "done"
                ? CheckCircle2
                : step.state === "current"
                  ? Clock3
                  : step.state === "rejected"
                    ? XCircle
                    : Circle
            return (
              <div
                key={step.title}
                className={cn(
                  "rounded-2xl border bg-card/70 p-4 backdrop-blur-sm transition-colors",
                  step.state === "done" && "border-success/25",
                  step.state === "current" && "border-warning/35",
                  step.state === "rejected" && "border-destructive/25",
                  step.state === "locked" && "border-border/70"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={cn(
                      "inline-flex size-8 items-center justify-center rounded-lg",
                      step.state === "done" && "bg-success/12 text-success",
                      step.state === "current" && "bg-warning/15 text-warning",
                      step.state === "rejected" && "bg-destructive/10 text-destructive",
                      step.state === "locked" && "bg-muted text-muted-foreground"
                    )}
                  >
                    <Icon className="size-4.5" />
                  </span>
                  <span className="text-[11px] font-bold tracking-wider text-muted-foreground/70 uppercase">
                    Step {index + 1}
                  </span>
                </div>
                <p className="mt-3 text-sm font-bold text-foreground">{step.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  {step.description}
                </p>
              </div>
            )
          })}
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
        <Card className="rounded-3xl">
          <CardHeader>
            <CardTitle>Applicant details</CardTitle>
            <CardDescription>
              The profile and access level attached to this application.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="flex items-center gap-3.5 rounded-2xl border border-border/60 bg-muted/25 p-4">
              <Avatar className="size-12">
                {application.image ? (
                  <AvatarImage src={application.image} alt={application.name} />
                ) : null}
                <AvatarFallback className="bg-gradient-to-br from-brand-teal to-primary-strong text-sm font-bold text-white dark:text-brand-deep">
                  {getInitials(application.name)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-foreground">
                  {application.name}
                </p>
                <p className="flex items-center gap-1.5 truncate text-xs text-muted-foreground">
                  <Mail className="size-3.5 shrink-0" />
                  {application.email}
                </p>
              </div>
              <div className="ml-auto hidden sm:block">
                <RoleBadge role={application.role} />
              </div>
            </div>

            <dl className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-border/60 bg-card px-3.5 py-3">
                <dt className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                  <UserRound className="size-3.5 text-primary" />
                  Account type
                </dt>
                <dd className="mt-1.5 text-sm font-semibold text-foreground">
                  Doctor / Clinic
                </dd>
              </div>
              <div className="rounded-xl border border-border/60 bg-card px-3.5 py-3">
                <dt className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                  <ShieldCheck className="size-3.5 text-primary" />
                  Approval status
                </dt>
                <dd className="mt-1.5">
                  <ApprovalStatusBadge status={status} />
                </dd>
              </div>
              <div className="rounded-xl border border-border/60 bg-card px-3.5 py-3">
                <dt className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                  <BadgeCheck className="size-3.5 text-primary" />
                  Email verified
                </dt>
                <dd className="mt-1.5 text-sm font-semibold text-foreground">
                  {application.emailVerified ? "Verified" : "Not verified yet"}
                </dd>
              </div>
              <div className="rounded-xl border border-border/60 bg-card px-3.5 py-3">
                <dt className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                  <CalendarDays className="size-3.5 text-primary" />
                  Applied on
                </dt>
                <dd className="mt-1.5 text-sm font-semibold text-foreground">
                  {formatDate(application.createdAt)}
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        <Card className="rounded-3xl">
          <CardHeader>
            <CardTitle>
              {isPending && "What happens next"}
              {isApproved && "Verified provider"}
              {isRejected && "Need help?"}
            </CardTitle>
            <CardDescription>
              {isPending && "A quick look at what to expect while you wait."}
              {isApproved && "Your provider account is active and in good standing."}
              {isRejected && "Your patient account is still available to you."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {isPending ? (
              <>
                <div className="rounded-xl border border-border/60 bg-muted/25 p-3.5 text-sm leading-relaxed text-muted-foreground">
                  <strong className="font-semibold text-foreground">Admin review.</strong>{" "}
                  A CareSync administrator checks every Doctor / Clinic application before
                  granting operator access.
                </div>
                <div className="rounded-xl border border-border/60 bg-muted/25 p-3.5 text-sm leading-relaxed text-muted-foreground">
                  <strong className="font-semibold text-foreground">Stay signed in.</strong>{" "}
                  Use <em>Refresh status</em> above or come back anytime to see the latest
                  decision.
                </div>
                <Button
                  variant="outline"
                  className="w-full"
                  nativeButton={false}
                  render={<Link href="/dashboard" />}
                >
                  Open patient dashboard
                  <ArrowRight />
                </Button>
              </>
            ) : null}

            {isApproved ? (
              <>
                <div className="flex items-center gap-3 rounded-xl border border-success/25 bg-success/10 p-3.5">
                  <BadgeCheck className="size-5 shrink-0 text-success" />
                  <p className="text-sm leading-relaxed text-foreground">
                    Operator dashboard access is enabled for{" "}
                    <strong className="font-semibold">{application.email}</strong>.
                  </p>
                </div>
                <div className="rounded-xl border border-border/60 bg-muted/25 p-3.5 text-sm leading-relaxed text-muted-foreground">
                  Your verified status means patients and administrators can trust that
                  your provider account has been reviewed.
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  <Button
                    nativeButton={false}
                    render={<Link href="/operator/slots" />}
                  >
                    <CalendarDays />
                    Manage slots
                    <ArrowRight />
                  </Button>
                  <Button
                    variant="outline"
                    nativeButton={false}
                    render={<Link href="/operator/appointments" />}
                  >
                    <Clock3 />
                    Appointment queue
                  </Button>
                </div>
                <Button
                  variant="outline"
                  className="w-full"
                  nativeButton={false}
                  render={<Link href="/dashboard" />}
                >
                  Back to dashboard
                  <ArrowRight />
                </Button>
              </>
            ) : null}

            {isRejected ? (
              <>
                <div className="rounded-xl border border-destructive/25 bg-destructive/6 p-3.5 text-sm leading-relaxed text-muted-foreground">
                  Operator features remain restricted for rejected applications. If you
                  believe this decision was made in error, reach out to a CareSync
                  administrator with your registered email.
                </div>
                <Button
                  className="w-full"
                  nativeButton={false}
                  render={<Link href="/dashboard" />}
                >
                  Go to my dashboard
                  <ArrowRight />
                </Button>
              </>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
