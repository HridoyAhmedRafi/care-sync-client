"use client"

import { MetricCard } from "@/components/analytics/metric-card"
import {
  StatusDonut,
  TrendBarChart,
  type TrendChartPoint,
} from "@/components/analytics/analytics-charts"
import { ErrorState } from "@/components/shared/error-state"
import { PageHeader } from "@/components/shared/page-header"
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
import { formatAxisNumber, formatCompactCurrency } from "@/lib/analytics-format"
import { fetchAdminAnalyticsOverview, fetchAdminAnalyticsRevenue } from "@/lib/analytics"
import { ApiClientError } from "@/lib/api"
import { formatPaymentAmount } from "@/lib/format"
import type { AdminAnalyticsOverview, AdminAnalyticsRevenue, StatusCountItem } from "@/types/analytics"
import type { AppointmentStatus } from "@/types/appointments"
import {
  Activity,
  ArrowRight,
  BadgeCheck,
  BarChart3,
  CalendarDays,
  CreditCard,
  LayoutGrid,
  MessageSquareText,
  RefreshCw,
  ShieldCheck,
  Stethoscope,
  UsersRound,
} from "lucide-react"
import Link from "next/link"
import { useCallback, useEffect, useState } from "react"

interface AdminOverviewData {
  overview: AdminAnalyticsOverview
  revenue: AdminAnalyticsRevenue
}

function OverviewSkeleton() {
  return (
    <div className="space-y-5" role="status" aria-label="Loading admin overview">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {Array.from({ length: 5 }, (_, index) => (
          <Skeleton key={index} className="h-32 rounded-3xl" />
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <Skeleton className="h-72 rounded-3xl" />
        <Skeleton className="h-72 rounded-3xl" />
      </div>
      <Skeleton className="h-56 rounded-3xl" />
    </div>
  )
}

export function AdminOverview() {
  const [data, setData] = useState<AdminOverviewData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let active = true
    Promise.all([
      fetchAdminAnalyticsOverview({ range: "month" }),
      fetchAdminAnalyticsRevenue({ range: "month" }),
    ])
      .then(([overview, revenue]) => {
        if (!active) return
        setData({ overview, revenue })
        setError(null)
      })
      .catch((cause) => {
        if (!active) return
        setData(null)
        setError(
          cause instanceof ApiClientError
            ? cause.message
            : "Unable to load platform overview."
        )
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [reloadKey])

  const refresh = useCallback(() => {
    setLoading(true)
    setReloadKey((value) => value + 1)
  }, [])
  useRefreshOnFocus(refresh)

  if (loading) return <OverviewSkeleton />
  if (error || !data) {
    return (
      <div className="space-y-5">
        <PageHeader
          eyebrow="Administration"
          title="Platform overview"
          description="System-wide operations and activity."
          icon={ShieldCheck}
        />
        <ErrorState
          title="Unable to load the platform overview"
          message={error ?? "Platform metrics are unavailable."}
          onRetry={refresh}
        />
      </div>
    )
  }

  const summary = data.overview.summary
  const appointmentsByStatus: Array<[AppointmentStatus, number]> = [
    ["pending", summary.pendingAppointments],
    ["confirmed", summary.confirmedAppointments],
    ["in-progress", summary.inProgressAppointments],
    ["completed", summary.completedAppointments],
    ["cancelled", summary.cancelledAppointments],
    ["no-show", summary.noShowAppointments],
  ]
  const statusItems: StatusCountItem[] = appointmentsByStatus.map(
    ([status, count]) => ({ status, count })
  )
  const appointmentPoints: TrendChartPoint[] = data.overview.appointmentTrend.map(
    (point) => ({ bucket: point.bucket, value: point.count })
  )
  const revenuePoints: TrendChartPoint[] = data.revenue.revenueTrend.map(
    (point) => ({ bucket: point.bucket, value: point.revenue })
  )

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Administration"
        title="Platform overview"
        description={`System snapshot and CareSync activity for ${data.overview.range.from} to ${data.overview.range.to}.`}
        icon={ShieldCheck}
        actions={
          <>
            <Button variant="outline" onClick={refresh} disabled={loading}>
              <RefreshCw />
              Refresh
            </Button>
            <Button nativeButton={false} render={<Link href="/admin?tab=providers" />}>
              <BadgeCheck />
              Review approvals
              <ArrowRight />
            </Button>
          </>
        }
      />

      <section aria-label="System summary" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <MetricCard
          icon={UsersRound}
          label="Patients"
          value={String(summary.totalPatients)}
          hint={`${summary.totalUsers} registered accounts`}
        />
        <MetricCard
          icon={Stethoscope}
          label="Operators"
          value={String(summary.totalOperators)}
          hint={`${summary.totalProviders} doctor and clinic profiles`}
          tone="info"
        />
        <MetricCard
          icon={BadgeCheck}
          label="Pending approvals"
          value={String(data.overview.providerVerification.pending)}
          hint="Provider profiles awaiting review"
          tone="warning"
        />
        <MetricCard
          icon={CalendarDays}
          label="Appointments"
          value={String(summary.totalAppointments)}
          hint="Starting in the current month"
          tone="violet"
        />
        <MetricCard
          icon={CreditCard}
          label="Payments collected"
          value={formatPaymentAmount(
            data.revenue.summary.totalRevenue,
            data.revenue.summary.currency
          )}
          hint={`${data.revenue.summary.paidPayments} verified payments this month`}
          tone="success"
        />
      </section>

      <div className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
        <Card className="rounded-3xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="size-4.5 text-primary" />
              Appointment activity
            </CardTitle>
            <CardDescription>
              Appointment counts grouped by start date for the selected month.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <TrendBarChart
              points={appointmentPoints}
              granularity={data.overview.range.granularity}
              ariaLabel={`Platform appointments from ${data.overview.range.from} to ${data.overview.range.to}`}
              formatValue={(value) =>
                `${value} appointment${value === 1 ? "" : "s"}`
              }
              formatAxisValue={formatAxisNumber}
              emptyTitle="No appointment activity in this range"
              emptyDescription="Platform appointments will appear when booked."
            />
          </CardContent>
        </Card>
        <Card className="rounded-3xl">
          <CardHeader>
            <CardTitle>Appointment status</CardTitle>
            <CardDescription>
              Status distribution for appointments starting in this month.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <StatusDonut items={statusItems} />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
        <Card className="rounded-3xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="size-4.5 text-primary" />
              Payment trend
            </CardTitle>
            <CardDescription>
              Verified successful payments by payment date.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <TrendBarChart
              points={revenuePoints}
              granularity={data.revenue.range.granularity}
              tone="revenue"
              ariaLabel={`Verified payment revenue from ${data.revenue.range.from} to ${data.revenue.range.to}`}
              formatValue={(value) =>
                formatPaymentAmount(value, data.revenue.summary.currency)
              }
              formatAxisValue={(value) =>
                formatCompactCurrency(value, data.revenue.summary.currency)
              }
              emptyTitle="No verified payments in this range"
              emptyDescription="Revenue appears after successful payments are verified."
            />
          </CardContent>
        </Card>
        <Card className="rounded-3xl">
          <CardHeader>
            <CardTitle>Provider verification</CardTitle>
            <CardDescription>
              Current provider profile and approval snapshot.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              ["Approved", data.overview.providerVerification.approved, "text-success"],
              ["Pending review", data.overview.providerVerification.pending, "text-warning"],
              ["Rejected", data.overview.providerVerification.rejected, "text-destructive"],
              ["Suspended", data.overview.providerVerification.suspended, "text-muted-foreground"],
            ].map(([label, count, color]) => (
              <div
                key={String(label)}
                className="flex items-center justify-between rounded-xl border border-border/60 bg-muted/20 px-3.5 py-3"
              >
                <span className="text-sm font-medium text-muted-foreground">
                  {label}
                </span>
                <span className={`text-sm font-extrabold ${color}`}>
                  {count}
                </span>
              </div>
            ))}
            <p className="text-xs leading-relaxed text-muted-foreground">
              {data.overview.providerVerification.active} provider profiles are currently active.
            </p>
          </CardContent>
        </Card>
      </div>

      <section aria-label="Admin quick actions" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <AdminAction
          href="/admin?tab=operators"
          icon={UsersRound}
          title="Manage accounts"
          description="Review operator access and account records."
        />
        <AdminAction
          href="/admin?tab=providers"
          icon={BadgeCheck}
          title="Approve providers"
          description="Review doctor and clinic applications."
        />
        <AdminAction
          href="/admin?tab=departments"
          icon={LayoutGrid}
          title="Manage departments"
          description="Maintain the care directory taxonomy."
        />
        <AdminAction
          href="/admin?tab=appointments"
          icon={CalendarDays}
          title="Appointment oversight"
          description="Inspect and manage platform appointments."
        />
        <AdminAction
          href="/admin?tab=transactions"
          icon={CreditCard}
          title="Payment management"
          description="Audit transaction and payment records."
        />
        <AdminAction
          href="/admin?tab=reviews"
          icon={MessageSquareText}
          title="Moderate reviews"
          description="Review patient feedback and visibility."
        />
      </section>

      <Card className="rounded-3xl border-primary/15 bg-gradient-to-br from-primary-soft/50 via-card to-card">
        <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary-strong">
              <Activity className="size-5" />
            </span>
            <div>
              <p className="text-sm font-bold">Analytics detail</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Use the full analytics workspace to explore range filters, provider performance and detailed trends.
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            className="shrink-0"
            nativeButton={false}
            render={<Link href="/admin?tab=analytics" />}
          >
            Open analytics
            <ArrowRight />
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

function AdminAction({
  href,
  icon: Icon,
  title,
  description,
}: {
  href: string
  icon: typeof UsersRound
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

