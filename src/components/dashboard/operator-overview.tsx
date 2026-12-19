"use client"

import { MetricCard } from "@/components/analytics/metric-card"
import {
  StatusDonut,
  TrendBarChart,
  type TrendChartPoint,
} from "@/components/analytics/analytics-charts"
import { ErrorState } from "@/components/shared/error-state"
import { PageHeader } from "@/components/shared/page-header"
import { AppointmentStatusBadge } from "@/components/shared/status-badge"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useRefreshOnFocus } from "@/hooks/use-refresh-on-focus"
import { fetchOperatorAppointments } from "@/lib/appointments"
import { formatAxisNumber } from "@/lib/analytics-format"
import { fetchOperatorAnalyticsOverview } from "@/lib/analytics"
import { ApiClientError } from "@/lib/api"
import type { UserProfile } from "@/types/auth"
import type { Appointment } from "@/types/appointments"
import type { OperatorAnalyticsOverview } from "@/types/analytics"
import {
  Activity,
  ArrowRight,
  BarChart3,
  BadgeCheck,
  CalendarClock,
  CalendarDays,
  FileText,
  RefreshCw,
  Stethoscope,
} from "lucide-react"
import Link from "next/link"
import { useCallback, useEffect, useState } from "react"

interface OperatorOverviewData {
  analytics: OperatorAnalyticsOverview
  today: Appointment[]
  upcoming: Appointment[]
}

function formatAppointmentTime(appointment: Appointment) {
  const date = new Date(`${appointment.date}T${appointment.startTime}:00`)
  if (Number.isNaN(date.getTime())) return appointment.startTime
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date)
}

function OverviewSkeleton() {
  return (
    <div className="space-y-5" role="status" aria-label="Loading doctor overview">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-32 rounded-3xl" />
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <Skeleton className="h-72 rounded-3xl" />
        <Skeleton className="h-72 rounded-3xl" />
      </div>
      <Skeleton className="h-64 rounded-3xl" />
    </div>
  )
}

export function OperatorOverview({ profile }: { profile: UserProfile }) {
  const [data, setData] = useState<OperatorOverviewData | null>(null)
  const [loading, setLoading] = useState(profile.approvalStatus === "approved")
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    if (profile.approvalStatus !== "approved") {
      return
    }
    let active = true
    const today = new Date().toISOString().slice(0, 10)
    Promise.all([
      fetchOperatorAnalyticsOverview({ range: "month" }),
      fetchOperatorAppointments({
        scope: "upcoming",
        date: today,
        page: 1,
        pageSize: 5,
      }),
      fetchOperatorAppointments({ scope: "upcoming", page: 1, pageSize: 12 }),
    ])
      .then(([analytics, todayResult, upcomingResult]) => {
        if (!active) return
        setData({
          analytics,
          today: todayResult.appointments,
          upcoming: upcomingResult.appointments.filter(
            (appointment) => appointment.date !== today
          ).slice(0, 5),
        })
        setError(null)
      })
      .catch((cause) => {
        if (!active) return
        setData(null)
        setError(
          cause instanceof ApiClientError
            ? cause.message
            : "Unable to load your practice overview."
        )
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [profile.approvalStatus, reloadKey])

  const refresh = useCallback(() => {
    setLoading(true)
    setReloadKey((value) => value + 1)
  }, [])
  useRefreshOnFocus(refresh)

  if (profile.approvalStatus !== "approved") {
    return (
      <div className="space-y-5">
        <PageHeader
          eyebrow="Doctor overview"
          title="Your provider workspace"
          description="Manage your profile and track the approval status of your provider application."
          icon={Stethoscope}
        />
        <Alert
          variant={profile.approvalStatus === "rejected" ? "destructive" : "warning"}
          className="rounded-3xl p-6"
        >
          <BadgeCheck className="size-5" />
          <AlertTitle>
            {profile.approvalStatus === "pending"
              ? "Your application is under review"
              : "Your application needs attention"}
          </AlertTitle>
          <AlertDescription className="mt-1">
            {profile.approvalStatus === "pending"
              ? "Appointment and analytics tools unlock after an administrator approves your provider profile."
              : "Review your provider application and contact an administrator if you need help."}
          </AlertDescription>
          <div className="col-start-2 mt-4 flex flex-wrap gap-2">
            <Button nativeButton={false} render={<Link href="/operator" />}>
              Application status
              <ArrowRight />
            </Button>
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href="/operator/profile" />}
            >
              Provider profile
            </Button>
          </div>
        </Alert>
        <div className="grid gap-4 sm:grid-cols-2">
          <QuickAction
            href="/operator/profile"
            icon={Stethoscope}
            title="Complete provider profile"
            description="Review the professional details patients see."
          />
          <QuickAction
            href="/profile"
            icon={BadgeCheck}
            title="Manage account profile"
            description="Update your personal name and profile photo."
          />
        </div>
      </div>
    )
  }

  if (loading) return <OverviewSkeleton />
  if (error || !data) {
    return (
      <div className="space-y-5">
        <PageHeader
          eyebrow="Doctor overview"
          title="Practice at a glance"
          icon={Activity}
        />
        <ErrorState
          title="Unable to load your practice overview"
          message={error ?? "Practice data is unavailable."}
          onRetry={refresh}
        />
      </div>
    )
  }

  const summary = data.analytics.summary
  const trendPoints: TrendChartPoint[] = data.analytics.appointmentTrend.map(
    (point) => ({ bucket: point.bucket, value: point.count })
  )

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Doctor overview"
        title="Practice at a glance"
        description={`Your appointment workload and care activity for ${data.analytics.range.from} to ${data.analytics.range.to}.`}
        icon={Activity}
        actions={
          <>
            <Button variant="outline" onClick={refresh} disabled={loading}>
              <RefreshCw />
              Refresh
            </Button>
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href="/operator/appointments" />}
            >
              <CalendarClock />
              Appointment queue
            </Button>
          </>
        }
      />

      <section aria-label="Practice summary" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          icon={CalendarDays}
          label="Appointments"
          value={String(summary.totalAppointments)}
          hint="Starting in the current month"
        />
        <MetricCard
          icon={CalendarClock}
          label="Pending"
          value={String(summary.pendingAppointments)}
          hint="Awaiting your review"
          tone="warning"
        />
        <MetricCard
          icon={Activity}
          label="In progress"
          value={String(summary.inProgressAppointments)}
          hint={`${summary.confirmedAppointments} confirmed`}
          tone="info"
        />
        <MetricCard
          icon={BadgeCheck}
          label="Completed"
          value={String(summary.completedAppointments)}
          hint={`${summary.completionRate}% completion rate in range`}
          tone="success"
        />
      </section>

      <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
        <Card className="rounded-3xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="size-4.5 text-primary" />
              Appointment trend
            </CardTitle>
            <CardDescription>
              Patient appointments by start date · monthly buckets for the selected range.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <TrendBarChart
              points={trendPoints}
              granularity={data.analytics.range.granularity}
              ariaLabel={`Appointment trend from ${data.analytics.range.from} to ${data.analytics.range.to}`}
              formatValue={(value) =>
                `${value} appointment${value === 1 ? "" : "s"}`
              }
              formatAxisValue={formatAxisNumber}
              emptyTitle="No appointments in this range"
              emptyDescription="New appointments will appear when they are booked."
            />
          </CardContent>
        </Card>
        <Card className="rounded-3xl">
          <CardHeader>
            <CardTitle>Appointment status</CardTitle>
            <CardDescription>
              Status breakdown for appointments in the current analytics range.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <StatusDonut items={data.analytics.statusBreakdown} />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <AppointmentList
          title="Today's appointments"
          description="Patients scheduled to see you today."
          appointments={data.today}
          emptyText="No appointments are scheduled for today."
        />
        <AppointmentList
          title="Coming up next"
          description="Your next scheduled appointments after today."
          appointments={data.upcoming}
          emptyText="No later upcoming appointments are currently listed."
        />
      </div>

      <section aria-label="Doctor quick actions" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <QuickAction
          href="/operator/appointments"
          icon={CalendarClock}
          title="Manage appointments"
          description="Review, confirm and update patient visits."
        />
        <QuickAction
          href="/operator/slots"
          icon={CalendarDays}
          title="Manage availability"
          description="Create and maintain consultation slots."
        />
        <QuickAction
          href="/operator/prescriptions"
          icon={FileText}
          title="Prescriptions"
          description="Review and create visit prescriptions."
        />
        <QuickAction
          href="/operator/analytics"
          icon={BarChart3}
          title="Full analytics"
          description="Explore practice trends and performance."
        />
      </section>
    </div>
  )
}

function AppointmentList({
  title,
  description,
  appointments,
  emptyText,
}: {
  title: string
  description: string
  appointments: Appointment[]
  emptyText: string
}) {
  return (
    <Card className="rounded-3xl">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        {appointments.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border/70 bg-muted/20 px-4 py-7 text-center text-sm text-muted-foreground">
            {emptyText}
          </p>
        ) : (
          <ul className="space-y-2.5">
            {appointments.map((appointment) => (
              <li
                key={appointment.id}
                className="flex flex-col gap-3 rounded-2xl border border-border/60 bg-muted/20 p-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold">
                    {appointment.patient?.name ?? "Patient"}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    {formatAppointmentTime(appointment)} · {appointment.provider.name}
                  </p>
                </div>
                <AppointmentStatusBadge status={appointment.status} />
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}

function QuickAction({
  href,
  icon: Icon,
  title,
  description,
}: {
  href: string
  icon: typeof CalendarDays
  title: string
  description: string
}) {
  return (
    <Link
      href={href}
      className="group rounded-2xl border border-border/60 bg-card p-4 transition-colors hover:border-primary/25 hover:bg-primary-soft/25"
    >
      <span className="inline-flex size-9 items-center justify-center rounded-xl bg-primary-soft text-primary-strong">
        <Icon className="size-4.5" />
      </span>
      <p className="mt-3 flex items-center gap-1 text-sm font-bold text-foreground">
        {title}
        <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
      </p>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{description}</p>
    </Link>
  )
}
