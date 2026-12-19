"use client"

import {
  StatusDonut,
  TrendBarChart,
  type TrendChartPoint,
} from "@/components/analytics/analytics-charts"
import { AnalyticsRangeFilter } from "@/components/analytics/analytics-range-filter"
import { MetricCard } from "@/components/analytics/metric-card"
import { ErrorState } from "@/components/shared/error-state"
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
import { Skeleton } from "@/components/ui/skeleton"
import { ApiClientError } from "@/lib/api"
import {
  formatAnalyticsPercent,
  formatCompactCurrency,
  formatAxisNumber,
} from "@/lib/analytics-format"
import { fetchOperatorAnalyticsOverview } from "@/lib/analytics"
import { useRefreshOnFocus } from "@/hooks/use-refresh-on-focus"
import {
  formatPaymentAmount,
  VERIFICATION_STATUS_LABELS,
} from "@/lib/format"
import type {
  AnalyticsRangeQuery,
  OperatorAnalyticsOverview,
} from "@/types/analytics"
import { cn } from "cn"
import {
  Activity,
  BarChart3,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  Inbox,
  Percent,
  RefreshCw,
  Star,
  Wallet,
} from "lucide-react"
import Link from "next/link"
import { useCallback, useEffect, useState } from "react"

const DEFAULT_QUERY: AnalyticsRangeQuery = { range: "month" }

function OperatorAnalyticsSkeleton() {
  return (
    <div
      className="space-y-5"
      role="status"
      aria-label="Loading practice analytics"
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <Skeleton key={item} className="h-32 rounded-3xl" />
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <Skeleton className="h-64 rounded-3xl" />
        <Skeleton className="h-64 rounded-3xl" />
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <Skeleton className="h-72 rounded-3xl" />
        <Skeleton className="h-72 rounded-3xl" />
      </div>
      <Skeleton className="h-48 rounded-3xl" />
    </div>
  )
}

export function OperatorAnalytics() {
  const [query, setQuery] = useState<AnalyticsRangeQuery>(DEFAULT_QUERY)
  const [data, setData] = useState<OperatorAnalyticsOverview | null>(null)
  const [loadedKey, setLoadedKey] = useState<string | null>(null)
  const [loadedQueryKey, setLoadedQueryKey] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  const queryKey = `${query.range}|${query.from ?? ""}|${query.to ?? ""}`
  const requestKey = `${queryKey}|${reloadKey}`
  const busy = loadedKey !== requestKey
  const loading = loadedQueryKey !== queryKey

  useEffect(() => {
    let active = true
    fetchOperatorAnalyticsOverview({
      range: query.range,
      from: query.range === "custom" ? query.from : undefined,
      to: query.range === "custom" ? query.to : undefined,
    })
      .then((result) => {
        if (!active) return
        setData(result)
        setError(null)
        setLoadedKey(requestKey)
        setLoadedQueryKey(queryKey)
      })
      .catch((err) => {
        if (!active) return
        setData(null)
        setError(
          err instanceof ApiClientError
            ? err.message
            : "Unable to load practice analytics."
        )
        setLoadedKey(requestKey)
        setLoadedQueryKey(queryKey)
      })
    return () => {
      active = false
    }
  }, [query.range, query.from, query.to, reloadKey, requestKey, queryKey])

  const refresh = useCallback(() => setReloadKey((value) => value + 1), [])
  useRefreshOnFocus(refresh)

  const appointmentPoints: TrendChartPoint[] = (data?.appointmentTrend ?? []).map(
    (point) => ({ bucket: point.bucket, value: point.count })
  )
  const revenuePoints: TrendChartPoint[] = (data?.revenueTrend ?? []).map(
    (point) => ({ bucket: point.bucket, value: point.revenue })
  )

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Analytics"
        title="Practice analytics"
        description="Track appointment volume, statuses, successful payment revenue and patient ratings for your provider account. Metrics are always scoped to your own practice."
        icon={BarChart3}
        actions={
          <>
            <Button variant="outline" onClick={refresh} disabled={busy}>
              <RefreshCw className={cn(busy && "animate-spin")} />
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

      <AnalyticsRangeFilter
        value={query}
        rangeInfo={data?.range ?? null}
        onChange={setQuery}
      />

      {loading ? (
        <OperatorAnalyticsSkeleton />
      ) : error ? (
        <ErrorState
          title="Unable to load practice analytics"
          message={error}
          onRetry={() => {
            setError(null)
            setLoadedQueryKey(null)
            refresh()
          }}
        />
      ) : data ? (
        <div className="space-y-5">
          <Card className="rounded-3xl border-primary/15 bg-gradient-to-br from-primary-soft/60 via-card to-card">
            <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-teal to-primary-strong text-white shadow-soft dark:text-brand-deep">
                  <Activity className="size-5" />
                </span>
                <div>
                  <p className="text-sm font-bold text-foreground">
                    {data.scope.providerName}
                  </p>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {data.scope.providerType === "clinic" ? "Clinic" : "Doctor"}{" "}
                    practice ·{" "}
                    {VERIFICATION_STATUS_LABELS[data.scope.verificationStatus]}{" "}
                    · analytics scoped to your provider account only.
                  </p>
                </div>
              </div>
              <Badge variant="outline" className="font-medium">
                {data.range.timezone} calendar days
              </Badge>
            </CardContent>
          </Card>

          <section
            aria-label="Practice summary metrics"
            className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
          >
            <MetricCard
              icon={CalendarDays}
              label="Total appointments"
              value={String(data.summary.totalAppointments)}
              hint={`${data.summary.completedAppointments} completed · ${data.summary.cancelledAppointments} cancelled · ${data.summary.noShowAppointments} no-show`}
            />
            <MetricCard
              icon={Percent}
              label="Completion rate"
              value={formatAnalyticsPercent(data.summary.completionRate)}
              hint={`${data.summary.completedAppointments} of ${data.summary.totalAppointments} appointments completed`}
              tone="success"
            />
            <MetricCard
              icon={Wallet}
              label="Total revenue"
              value={formatPaymentAmount(
                data.summary.totalRevenue,
                data.summary.currency
              )}
              hint={`${data.summary.paidPayments} successful payment${data.summary.paidPayments === 1 ? "" : "s"} · paid date basis`}
              tone="info"
            />
            <MetricCard
              icon={Star}
              label="Average rating"
              value={
                data.summary.totalReviews > 0
                  ? data.summary.averageRating.toFixed(1)
                  : "—"
              }
              hint={`${data.summary.totalReviews} visible review${data.summary.totalReviews === 1 ? "" : "s"} in range`}
              tone="warning"
            />
          </section>

          <div className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
            <Card className="rounded-3xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle2 className="size-4.5 text-primary" />
                  Appointment status
                </CardTitle>
                <CardDescription>
                  Distribution of appointments by status for appointments
                  starting in the selected range.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <StatusDonut items={data.statusBreakdown} />
              </CardContent>
            </Card>

            <Card className="rounded-3xl">
              <CardHeader>
                <CardTitle>How metrics are dated</CardTitle>
                <CardDescription>
                  Appointment metrics and revenue use different date fields so
                  each figure reflects the right event.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="rounded-xl border border-border/60 bg-muted/25 px-3.5 py-3">
                  <p className="text-[10px] font-bold tracking-wide text-muted-foreground uppercase">
                    Appointments
                  </p>
                  <p className="mt-1 text-sm font-semibold text-foreground">
                    {data.dateBasis.appointments}
                  </p>
                </div>
                <div className="rounded-xl border border-border/60 bg-muted/25 px-3.5 py-3">
                  <p className="text-[10px] font-bold tracking-wide text-muted-foreground uppercase">
                    Revenue
                  </p>
                  <p className="mt-1 text-sm font-semibold text-foreground">
                    {data.dateBasis.revenue}
                  </p>
                </div>
                <div className="rounded-xl border border-border/60 bg-muted/25 px-3.5 py-3">
                  <p className="text-[10px] font-bold tracking-wide text-muted-foreground uppercase">
                    Reviews
                  </p>
                  <p className="mt-1 text-sm font-semibold text-foreground">
                    {data.dateBasis.reviews}
                  </p>
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Revenue counts only verified successful payments (paid
                  transactions), once per appointment. Hidden reviews are
                  excluded from rating metrics.
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <Card className="rounded-3xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="size-4.5 text-primary" />
                  Appointment trend
                </CardTitle>
                <CardDescription>
                  Appointments by start date ·{" "}
                  {data.range.granularity === "day"
                    ? "daily buckets"
                    : "monthly buckets"}
                  .
                </CardDescription>
              </CardHeader>
              <CardContent>
                <TrendBarChart
                  points={appointmentPoints}
                  granularity={data.range.granularity}
                  tone="appointments"
                  ariaLabel={`Appointment trend from ${data.range.from} to ${data.range.to}`}
                  formatValue={(value) =>
                    `${value} appointment${value === 1 ? "" : "s"}`
                  }
                  formatAxisValue={formatAxisNumber}
                  emptyTitle="No appointments in this range"
                  emptyDescription="Appointments starting in this date range will appear here."
                />
              </CardContent>
            </Card>

            <Card className="rounded-3xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wallet className="size-4.5 text-primary" />
                  Revenue trend
                </CardTitle>
                <CardDescription>
                  Successful payments by paid date ·{" "}
                  {data.range.granularity === "day"
                    ? "daily buckets"
                    : "monthly buckets"}
                  .
                </CardDescription>
              </CardHeader>
              <CardContent>
                <TrendBarChart
                  points={revenuePoints}
                  granularity={data.range.granularity}
                  tone="revenue"
                  ariaLabel={`Revenue trend from ${data.range.from} to ${data.range.to}`}
                  formatValue={(value) =>
                    formatPaymentAmount(value, data.summary.currency)
                  }
                  formatAxisValue={(value) =>
                    formatCompactCurrency(value, data.summary.currency)
                  }
                  emptyTitle="No successful payments in this range"
                  emptyDescription="Verified paid transactions with a payment date in this range will appear here."
                />
              </CardContent>
            </Card>
          </div>

          <Card className="rounded-3xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Inbox className="size-4.5 text-primary" />
                Top departments
              </CardTitle>
              <CardDescription>
                Departments with the most appointments in the selected range,
                ranked by appointment volume.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {data.topDepartments.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border/70 bg-muted/20 px-4 py-8 text-center">
                  <p className="text-sm font-semibold text-foreground">
                    No department activity
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Appointments starting in this range will be grouped by
                    department here.
                  </p>
                </div>
              ) : (
                <div className="grid gap-3 md:grid-cols-2">
                  {data.topDepartments.map((department) => (
                    <div
                      key={`${department.departmentId ?? "unassigned"}-${department.departmentName}`}
                      className="space-y-2 rounded-2xl border border-border/60 bg-muted/20 p-3.5"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {department.departmentName}
                        </p>
                        <span className="shrink-0 text-xs font-bold text-foreground">
                          {department.appointments} appointment
                          {department.appointments === 1 ? "" : "s"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>{department.completed} completed</span>
                        <span>
                          {formatAnalyticsPercent(department.completionRate)}{" "}
                          completion
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.min(100, Math.max(0, department.completionRate))}%`,
                            background: "var(--chart-1)",
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      ) : null}
    </div>
  )
}
