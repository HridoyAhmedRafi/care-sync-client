"use client"

import {
  StatusDonut,
  TrendBarChart,
  type TrendChartPoint,
} from "@/components/analytics/analytics-charts"
import { AnalyticsRangeFilter } from "@/components/analytics/analytics-range-filter"
import { MetricCard } from "@/components/analytics/metric-card"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { Pagination } from "@/components/shared/pagination"
import { StarRatingDisplay } from "@/components/shared/star-rating"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { ApiClientError } from "@/lib/api"
import {
  formatAnalyticsPercent,
  formatAxisNumber,
  formatCompactCurrency,
} from "@/lib/analytics-format"
import {
  fetchAdminAnalyticsDoctors,
  fetchAdminAnalyticsOverview,
  fetchAdminAnalyticsRevenue,
} from "@/lib/analytics"
import { useRefreshOnFocus } from "@/hooks/use-refresh-on-focus"
import {
  formatPaymentAmount,
  VERIFICATION_STATUS_LABELS,
} from "@/lib/format"
import type { PaginationMeta, VerificationStatus } from "@/types/catalog"
import type {
  AdminAnalyticsOverview,
  AdminAnalyticsRevenue,
  AnalyticsRangeQuery,
  ProviderPerformanceItem,
  ProviderTypeFilter,
  VerificationStatusFilter,
} from "@/types/analytics"
import { cn } from "cn"
import {
  BadgeCheck,
  BarChart3,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Inbox,
  RefreshCw,
  ShieldCheck,
  Star,
  Stethoscope,
  UsersRound,
  UserRound,
  Wallet,
  XCircle,
} from "lucide-react"
import { useCallback, useEffect, useState } from "react"

const PAGE_SIZE = 10
const DEFAULT_QUERY: AnalyticsRangeQuery = { range: "month" }

const PROVIDER_TYPE_OPTIONS: Array<{
  value: ProviderTypeFilter
  label: string
}> = [
  { value: "all", label: "All provider types" },
  { value: "doctor", label: "Doctors" },
  { value: "clinic", label: "Clinics" },
]

const VERIFICATION_OPTIONS: Array<{
  value: VerificationStatusFilter
  label: string
}> = [
  { value: "all", label: "All verification statuses" },
  { value: "pending", label: "Pending review" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "suspended", label: "Suspended" },
]

const VERIFICATION_BADGE_VARIANT: Record<
  VerificationStatus,
  "warning" | "success" | "destructive" | "outline"
> = {
  pending: "warning",
  approved: "success",
  rejected: "destructive",
  suspended: "outline",
}

function errorMessage(err: unknown, fallback: string): string {
  return err instanceof ApiClientError ? err.message : fallback
}

function OverviewSectionsSkeleton() {
  return (
    <div
      className="space-y-5"
      role="status"
      aria-label="Loading platform analytics"
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((item) => (
          <Skeleton key={item} className="h-28 rounded-3xl" />
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((item) => (
          <Skeleton key={item} className="h-32 rounded-3xl" />
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <Skeleton className="h-72 rounded-3xl" />
        <Skeleton className="h-72 rounded-3xl" />
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <Skeleton className="h-64 rounded-3xl" />
        <Skeleton className="h-64 rounded-3xl" />
      </div>
      <Skeleton className="h-64 rounded-3xl" />
    </div>
  )
}

function DoctorsTableSkeleton() {
  return (
    <div
      className="space-y-3 p-5"
      role="status"
      aria-label="Loading provider performance"
    >
      {[1, 2, 3, 4, 5].map((item) => (
        <div
          key={item}
          className="grid grid-cols-[1.4fr_0.8fr_0.9fr_0.9fr_0.8fr_0.9fr_0.8fr] items-center gap-3"
        >
          <Skeleton className="h-9 w-40" />
          <Skeleton className="h-6 w-16 rounded-full" />
          <Skeleton className="h-6 w-20 rounded-full" />
          <Skeleton className="h-9 w-20" />
          <Skeleton className="h-5 w-14" />
          <Skeleton className="h-9 w-24" />
          <Skeleton className="h-5 w-20" />
        </div>
      ))}
    </div>
  )
}

function ProviderRating({
  averageRating,
  totalReviews,
}: {
  averageRating: number
  totalReviews: number
}) {
  if (totalReviews === 0) {
    return <span className="text-xs text-muted-foreground">No reviews</span>
  }
  return (
    <StarRatingDisplay
      value={averageRating}
      count={totalReviews}
      size="sm"
    />
  )
}

function ProviderVerificationBadge({
  status,
  isActive,
}: {
  status: VerificationStatus
  isActive: boolean
}) {
  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      <Badge variant={VERIFICATION_BADGE_VARIANT[status]}>
        {VERIFICATION_STATUS_LABELS[status]}
      </Badge>
      {!isActive ? <Badge variant="outline">Inactive</Badge> : null}
    </span>
  )
}

function OverviewSections({ data }: { data: AdminAnalyticsOverview }) {
  const { summary, providerVerification } = data
  const appointmentPoints: TrendChartPoint[] = data.appointmentTrend.map(
    (point) => ({ bucket: point.bucket, value: point.count })
  )
  const revenuePoints: TrendChartPoint[] = data.revenueTrend.map((point) => ({
    bucket: point.bucket,
    value: point.revenue,
  }))
  const verificationRows = [
    {
      label: "Approved",
      value: providerVerification.approved,
      color: "var(--success)",
    },
    {
      label: "Pending review",
      value: providerVerification.pending,
      color: "var(--warning)",
    },
    {
      label: "Rejected",
      value: providerVerification.rejected,
      color: "var(--destructive)",
    },
    {
      label: "Suspended",
      value: providerVerification.suspended,
      color: "var(--muted-foreground)",
    },
    {
      label: "Active profiles",
      value: providerVerification.active,
      color: "var(--chart-1)",
    },
  ]

  return (
    <div className="space-y-5">
      <section aria-label="Platform snapshot" className="space-y-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-foreground">
              Platform snapshot
            </h2>
            <p className="text-sm text-muted-foreground">
              Account and provider counts reflect the current platform state and
              are not affected by the date range.
            </p>
          </div>
          <Badge variant="outline" className="w-fit font-medium">
            All-time snapshot
          </Badge>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <MetricCard
            icon={UsersRound}
            label="Total registered users"
            value={String(summary.totalUsers)}
            hint={`${summary.totalPatients} patient${summary.totalPatients === 1 ? "" : "s"} · ${summary.totalOperators} operator${summary.totalOperators === 1 ? "" : "s"}`}
          />
          <MetricCard
            icon={UserRound}
            label="Total patients"
            value={String(summary.totalPatients)}
            hint="Patient accounts registered on the platform"
            tone="info"
          />
          <MetricCard
            icon={ShieldCheck}
            label="Total operators"
            value={String(summary.totalOperators)}
            hint="Doctor / Clinic operator accounts"
            tone="violet"
          />
          <MetricCard
            icon={Stethoscope}
            label="Total doctors"
            value={String(summary.totalDoctors)}
            hint="Doctor provider profiles"
            tone="success"
          />
          <MetricCard
            icon={Building2}
            label="Total clinics"
            value={String(summary.totalClinics)}
            hint="Clinic provider profiles"
            tone="warning"
          />
          <MetricCard
            icon={BadgeCheck}
            label="Total providers"
            value={String(summary.totalProviders)}
            hint={`${summary.totalDoctors} doctor${summary.totalDoctors === 1 ? "" : "s"} · ${summary.totalClinics} clinic${summary.totalClinics === 1 ? "" : "s"}`}
          />
        </div>
      </section>

      <section aria-label="Platform activity metrics" className="space-y-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-foreground">
              Activity in selected range
            </h2>
            <p className="text-sm text-muted-foreground">
              Appointment metrics use the appointment start date; revenue uses
              the successful payment paid date.
            </p>
          </div>
          <Badge variant="outline" className="w-fit font-medium">
            {data.range.from} → {data.range.to} · {data.range.timezone}
          </Badge>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <MetricCard
            icon={CalendarDays}
            label="Total appointments"
            value={String(summary.totalAppointments)}
            hint={`${summary.activeAppointments} active · ${summary.completedAppointments} completed`}
          />
          <MetricCard
            icon={Clock3}
            label="Active appointments"
            value={String(summary.activeAppointments)}
            hint={`${summary.pendingAppointments} pending · ${summary.confirmedAppointments} confirmed · ${summary.inProgressAppointments} in progress`}
            tone="info"
          />
          <MetricCard
            icon={CheckCircle2}
            label="Completed appointments"
            value={String(summary.completedAppointments)}
            hint={`${formatAnalyticsPercent(summary.completionRate)} completion rate`}
            tone="success"
          />
          <MetricCard
            icon={XCircle}
            label="Cancelled appointments"
            value={String(summary.cancelledAppointments)}
            hint={`${summary.noShowAppointments} no-show appointment${summary.noShowAppointments === 1 ? "" : "s"}`}
            tone="destructive"
          />
          <MetricCard
            icon={Wallet}
            label="Platform revenue"
            value={formatPaymentAmount(summary.totalRevenue, summary.currency)}
            hint={`${summary.paidPayments} successful payment${summary.paidPayments === 1 ? "" : "s"} · paid date basis`}
            tone="info"
          />
          <MetricCard
            icon={Star}
            label="Average rating"
            value={
              summary.totalReviews > 0
                ? summary.averageRating.toFixed(1)
                : "—"
            }
            hint={`${summary.totalReviews} visible review${summary.totalReviews === 1 ? "" : "s"} in range`}
            tone="warning"
          />
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="rounded-3xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="size-4.5 text-primary" />
              Appointment trend
            </CardTitle>
            <CardDescription>
              Platform-wide appointments by start date ·{" "}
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
              ariaLabel={`Platform appointment trend from ${data.range.from} to ${data.range.to}`}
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
              Verified successful payments by paid date ·{" "}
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
              ariaLabel={`Platform revenue trend from ${data.range.from} to ${data.range.to}`}
              formatValue={(value) =>
                formatPaymentAmount(value, summary.currency)
              }
              formatAxisValue={(value) =>
                formatCompactCurrency(value, summary.currency)
              }
              emptyTitle="No successful payments in this range"
              emptyDescription="Verified paid transactions with a payment date in this range will appear here."
            />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="rounded-3xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Inbox className="size-4.5 text-primary" />
              Top departments & specialties
            </CardTitle>
            <CardDescription>
              Departments with the most appointments in the selected range.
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
              <div className="space-y-3">
                {data.topDepartments.map((department) => (
                  <div
                    key={`${department.departmentId ?? "unassigned"}-${department.departmentName}`}
                    className="space-y-1.5 rounded-2xl border border-border/60 bg-muted/20 p-3.5"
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

        <Card className="rounded-3xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BadgeCheck className="size-4.5 text-primary" />
              Provider verification overview
            </CardTitle>
            <CardDescription>
              Current verification and activation state across all{" "}
              {providerVerification.totalProviders} provider
              {providerVerification.totalProviders === 1 ? "" : "s"}.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {verificationRows.map((row) => {
              const pct =
                providerVerification.totalProviders > 0
                  ? Math.round(
                      (row.value / providerVerification.totalProviders) * 100
                    )
                  : 0
              return (
                <div key={row.label} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span className="font-medium text-muted-foreground">
                      {row.label}
                    </span>
                    <span className="font-bold text-foreground">
                      {row.value}
                      <span className="ml-1.5 font-medium text-muted-foreground">
                        {pct}%
                      </span>
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${pct}%`,
                        background: row.color,
                      }}
                    />
                  </div>
                </div>
              )
            })}
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-3xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Star className="size-4.5 text-primary" />
            Top providers
          </CardTitle>
          <CardDescription>
            Providers ranked by appointment volume in the selected range, with
            completion, successful payment revenue and visible review ratings.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {data.topProviders.length === 0 ? (
            <div className="mx-5 mb-1 flex flex-col items-center justify-center rounded-2xl border border-dashed border-border/70 bg-muted/20 px-4 py-8 text-center sm:mx-6">
              <p className="text-sm font-semibold text-foreground">
                No provider activity
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Providers with appointments, successful payments or visible
                reviews in this range will appear here.
              </p>
            </div>
          ) : (
            <Table className="min-w-[820px]">
              <TableHeader>
                <TableRow>
                  <TableHead>Provider</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Appointments</TableHead>
                  <TableHead>Completion</TableHead>
                  <TableHead>Revenue</TableHead>
                  <TableHead>Rating</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.topProviders.map((provider) => (
                  <TableRow key={provider.providerId}>
                    <TableCell>
                      <div className="space-y-0.5">
                        <p className="text-sm font-semibold text-foreground">
                          {provider.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {provider.departments.length > 0
                            ? provider.departments.join(", ")
                            : "No department"}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="font-medium">
                        {provider.providerType === "clinic"
                          ? "Clinic"
                          : "Doctor"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-0.5">
                        <p className="text-sm font-semibold text-foreground">
                          {provider.totalAppointments}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {provider.completedAppointments} completed
                        </p>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm font-semibold text-foreground">
                      {formatAnalyticsPercent(provider.completionRate)}
                    </TableCell>
                    <TableCell>
                      <div className="space-y-0.5">
                        <p className="text-sm font-semibold text-foreground">
                          {formatPaymentAmount(
                            provider.totalRevenue,
                            provider.currency
                          )}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {provider.paidPayments} payment
                          {provider.paidPayments === 1 ? "" : "s"}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <ProviderRating
                        averageRating={provider.averageRating}
                        totalReviews={provider.totalReviews}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Card className="rounded-3xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock3 className="size-4.5 text-primary" />
            Appointment status breakdown
          </CardTitle>
          <CardDescription>
            Platform-wide distribution of appointments starting in the selected
            range.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <StatusDonut
            items={[
              {
                status: "pending",
                count: summary.pendingAppointments,
              },
              {
                status: "confirmed",
                count: summary.confirmedAppointments,
              },
              {
                status: "in-progress",
                count: summary.inProgressAppointments,
              },
              {
                status: "completed",
                count: summary.completedAppointments,
              },
              {
                status: "cancelled",
                count: summary.cancelledAppointments,
              },
              {
                status: "no-show",
                count: summary.noShowAppointments,
              },
            ]}
          />
        </CardContent>
      </Card>
    </div>
  )
}

function RevenueBreakdownCard({
  revenue,
  loading,
  error,
  onRetry,
}: {
  revenue: AdminAnalyticsRevenue | null
  loading: boolean
  error: string | null
  onRetry: () => void
}) {
  return (
    <Card className="rounded-3xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Wallet className="size-4.5 text-primary" />
          Revenue breakdown
        </CardTitle>
        <CardDescription>
          Successful payments by paid date, counted once per appointment. Top
          providers by revenue in the selected range.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {loading ? (
          <div className="space-y-3" role="status" aria-label="Loading revenue breakdown">
            <div className="grid gap-3 sm:grid-cols-3">
              <Skeleton className="h-20 rounded-2xl" />
              <Skeleton className="h-20 rounded-2xl" />
              <Skeleton className="h-20 rounded-2xl" />
            </div>
            <Skeleton className="h-32 rounded-2xl" />
          </div>
        ) : error ? (
          <ErrorState
            title="Unable to load revenue breakdown"
            message={error}
            onRetry={onRetry}
          />
        ) : revenue ? (
          <>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-border/60 bg-muted/25 px-4 py-3">
                <p className="text-[10px] font-bold tracking-wide text-muted-foreground uppercase">
                  Total revenue
                </p>
                <p className="mt-1 text-lg font-extrabold tracking-tight text-foreground">
                  {formatPaymentAmount(
                    revenue.summary.totalRevenue,
                    revenue.summary.currency
                  )}
                </p>
              </div>
              <div className="rounded-2xl border border-border/60 bg-muted/25 px-4 py-3">
                <p className="text-[10px] font-bold tracking-wide text-muted-foreground uppercase">
                  Successful payments
                </p>
                <p className="mt-1 text-lg font-extrabold tracking-tight text-foreground">
                  {revenue.summary.paidPayments}
                </p>
              </div>
              <div className="rounded-2xl border border-border/60 bg-muted/25 px-4 py-3">
                <p className="text-[10px] font-bold tracking-wide text-muted-foreground uppercase">
                  Average payment
                </p>
                <p className="mt-1 text-lg font-extrabold tracking-tight text-foreground">
                  {formatPaymentAmount(
                    revenue.summary.averagePayment,
                    revenue.summary.currency
                  )}
                </p>
              </div>
            </div>

            {revenue.byProvider.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border/70 bg-muted/20 px-4 py-8 text-center">
                <p className="text-sm font-semibold text-foreground">
                  No successful payments in this range
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Verified paid transactions with a payment date in this range
                  will be grouped by provider here.
                </p>
              </div>
            ) : (
              <ol className="space-y-2">
                {revenue.byProvider.map((item, index) => (
                  <li
                    key={item.providerId}
                    className="flex flex-col gap-2 rounded-2xl border border-border/60 bg-muted/20 px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-xs font-bold text-primary-strong">
                        {index + 1}
                      </span>
                      <p className="truncate text-sm font-semibold text-foreground">
                        {item.providerName}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-4 pl-10 sm:pl-0">
                      <span className="text-xs text-muted-foreground">
                        {item.paidPayments} payment
                        {item.paidPayments === 1 ? "" : "s"}
                      </span>
                      <span className="text-sm font-bold text-foreground">
                        {formatPaymentAmount(
                          item.revenue,
                          revenue.summary.currency
                        )}
                      </span>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </>
        ) : null}
      </CardContent>
    </Card>
  )
}

function ProviderPerformanceCard({
  providers,
  pagination,
  providerType,
  verificationStatus,
  loading,
  error,
  onProviderTypeChange,
  onVerificationChange,
  onPageChange,
  onRetry,
}: {
  providers: ProviderPerformanceItem[]
  pagination: PaginationMeta
  providerType: ProviderTypeFilter
  verificationStatus: VerificationStatusFilter
  loading: boolean
  error: string | null
  onProviderTypeChange: (value: ProviderTypeFilter) => void
  onVerificationChange: (value: VerificationStatusFilter) => void
  onPageChange: (page: number) => void
  onRetry: () => void
}) {
  const hasFilters = providerType !== "all" || verificationStatus !== "all"

  return (
    <Card className="rounded-3xl">
      <CardHeader className="gap-4">
        <div className="space-y-1">
          <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight text-foreground">
            <Stethoscope className="size-4.5 text-primary" />
            Provider performance
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Per-provider appointment, successful payment revenue and visible
            review metrics for the selected range. Only aggregate practice
            figures are shown — no patient information is included.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="admin-analytics-provider-type">Provider type</Label>
            <Select
              id="admin-analytics-provider-type"
              value={providerType}
              onChange={(event) =>
                onProviderTypeChange(event.target.value as ProviderTypeFilter)
              }
            >
              {PROVIDER_TYPE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="admin-analytics-verification">
              Verification status
            </Label>
            <Select
              id="admin-analytics-verification"
              value={verificationStatus}
              onChange={(event) =>
                onVerificationChange(
                  event.target.value as VerificationStatusFilter
                )
              }
            >
              {VERIFICATION_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </div>
        </div>
        <p className="text-xs text-muted-foreground">
          {loading
            ? "Loading provider performance..."
            : `${pagination.total} provider${pagination.total === 1 ? "" : "s"} match the current filters.`}
        </p>
      </CardHeader>

      {loading ? (
        <DoctorsTableSkeleton />
      ) : error ? (
        <CardContent>
          <ErrorState
            title="Unable to load provider performance"
            message={error}
            onRetry={onRetry}
          />
        </CardContent>
      ) : providers.length === 0 ? (
        <CardContent>
          <EmptyState
            icon={Inbox}
            title="No providers match these filters"
            description={
              hasFilters
                ? "Adjust the provider type or verification status filters to see other providers."
                : "Providers will appear here once they are registered on the platform."
            }
          />
        </CardContent>
      ) : (
        <CardContent className="space-y-4 p-0">
          <Table className="min-w-[1020px]">
            <TableHeader>
              <TableRow>
                <TableHead>Provider</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Verification</TableHead>
                <TableHead>Appointments</TableHead>
                <TableHead>Completion</TableHead>
                <TableHead>Revenue</TableHead>
                <TableHead>Rating</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {providers.map((provider) => (
                <TableRow key={provider.providerId}>
                  <TableCell>
                    <div className="space-y-0.5">
                      <p className="text-sm font-semibold text-foreground">
                        {provider.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {provider.departments.length > 0
                          ? provider.departments.join(", ")
                          : "No department"}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="font-medium">
                      {provider.providerType === "clinic" ? "Clinic" : "Doctor"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <ProviderVerificationBadge
                      status={provider.verificationStatus}
                      isActive={provider.isActive}
                    />
                  </TableCell>
                  <TableCell>
                    <div className="space-y-0.5">
                      <p className="text-sm font-semibold text-foreground">
                        {provider.totalAppointments}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {provider.completedAppointments} completed ·{" "}
                        {provider.cancelledAppointments} cancelled
                      </p>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm font-semibold text-foreground">
                    {formatAnalyticsPercent(provider.completionRate)}
                  </TableCell>
                  <TableCell>
                    <div className="space-y-0.5">
                      <p className="text-sm font-semibold text-foreground">
                        {formatPaymentAmount(
                          provider.totalRevenue,
                          provider.currency
                        )}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {provider.paidPayments} payment
                        {provider.paidPayments === 1 ? "" : "s"}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <ProviderRating
                      averageRating={provider.averageRating}
                      totalReviews={provider.totalReviews}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <div className="px-5 pb-5 sm:px-6">
            <Pagination
              pagination={pagination}
              onPageChange={onPageChange}
              disabled={loading}
            />
          </div>
        </CardContent>
      )}
    </Card>
  )
}

export function AdminAnalytics() {
  const [query, setQuery] = useState<AnalyticsRangeQuery>(DEFAULT_QUERY)
  const [reloadKey, setReloadKey] = useState(0)

  const [overview, setOverview] = useState<AdminAnalyticsOverview | null>(null)
  const [overviewKey, setOverviewKey] = useState<string | null>(null)
  const [overviewLoadedRangeKey, setOverviewLoadedRangeKey] = useState<
    string | null
  >(null)
  const [overviewError, setOverviewError] = useState<string | null>(null)

  const [revenue, setRevenue] = useState<AdminAnalyticsRevenue | null>(null)
  const [revenueKey, setRevenueKey] = useState<string | null>(null)
  const [revenueLoadedRangeKey, setRevenueLoadedRangeKey] = useState<
    string | null
  >(null)
  const [revenueError, setRevenueError] = useState<string | null>(null)

  const [providerType, setProviderType] = useState<ProviderTypeFilter>("all")
  const [verificationStatus, setVerificationStatus] =
    useState<VerificationStatusFilter>("all")
  const [page, setPage] = useState(1)
  const [providers, setProviders] = useState<ProviderPerformanceItem[]>([])
  const [pagination, setPagination] = useState<PaginationMeta>({
    total: 0,
    page: 1,
    pageSize: PAGE_SIZE,
    totalPages: 0,
  })
  const [doctorsKey, setDoctorsKey] = useState<string | null>(null)
  const [doctorsLoadedQueryKey, setDoctorsLoadedQueryKey] = useState<
    string | null
  >(null)
  const [doctorsError, setDoctorsError] = useState<string | null>(null)

  const queryRangeKey = `${query.range}|${query.from ?? ""}|${query.to ?? ""}`
  const requestRangeKey = `${queryRangeKey}|${reloadKey}`
  const overviewBusy = overviewKey !== requestRangeKey
  const overviewLoading = overviewLoadedRangeKey !== queryRangeKey
  const revenueBusy = revenueKey !== requestRangeKey
  const revenueLoading = revenueLoadedRangeKey !== queryRangeKey
  const doctorsQueryKey = `${queryRangeKey}|${providerType}|${verificationStatus}|${page}`
  const doctorsRequestKey = `${requestRangeKey}|${providerType}|${verificationStatus}|${page}`
  const doctorsBusy = doctorsKey !== doctorsRequestKey
  const doctorsLoading = doctorsLoadedQueryKey !== doctorsQueryKey
  const anyLoading = overviewBusy || revenueBusy || doctorsBusy

  useEffect(() => {
    let active = true
    fetchAdminAnalyticsOverview({
      range: query.range,
      from: query.range === "custom" ? query.from : undefined,
      to: query.range === "custom" ? query.to : undefined,
    })
      .then((result) => {
        if (!active) return
        setOverview(result)
        setOverviewError(null)
        setOverviewKey(requestRangeKey)
        setOverviewLoadedRangeKey(queryRangeKey)
      })
      .catch((err) => {
        if (!active) return
        setOverview(null)
        setOverviewError(
          errorMessage(err, "Unable to load platform analytics.")
        )
        setOverviewKey(requestRangeKey)
        setOverviewLoadedRangeKey(queryRangeKey)
      })
    return () => {
      active = false
    }
  }, [query.range, query.from, query.to, reloadKey, requestRangeKey, queryRangeKey])

  useEffect(() => {
    let active = true
    fetchAdminAnalyticsRevenue({
      range: query.range,
      from: query.range === "custom" ? query.from : undefined,
      to: query.range === "custom" ? query.to : undefined,
    })
      .then((result) => {
        if (!active) return
        setRevenue(result)
        setRevenueError(null)
        setRevenueKey(requestRangeKey)
        setRevenueLoadedRangeKey(queryRangeKey)
      })
      .catch((err) => {
        if (!active) return
        setRevenue(null)
        setRevenueError(
          errorMessage(err, "Unable to load revenue analytics.")
        )
        setRevenueKey(requestRangeKey)
        setRevenueLoadedRangeKey(queryRangeKey)
      })
    return () => {
      active = false
    }
  }, [query.range, query.from, query.to, reloadKey, requestRangeKey, queryRangeKey])

  useEffect(() => {
    let active = true
    fetchAdminAnalyticsDoctors({
      range: query.range,
      from: query.range === "custom" ? query.from : undefined,
      to: query.range === "custom" ? query.to : undefined,
      providerType,
      verificationStatus,
      page,
      pageSize: PAGE_SIZE,
    })
      .then((result) => {
        if (!active) return
        setProviders(result.providers)
        setPagination(result.pagination)
        setDoctorsError(null)
        setDoctorsKey(doctorsRequestKey)
        setDoctorsLoadedQueryKey(doctorsQueryKey)
      })
      .catch((err) => {
        if (!active) return
        setProviders([])
        setDoctorsError(
          errorMessage(err, "Unable to load provider performance.")
        )
        setDoctorsKey(doctorsRequestKey)
        setDoctorsLoadedQueryKey(doctorsQueryKey)
      })
    return () => {
      active = false
    }
  }, [
    query.range,
    query.from,
    query.to,
    providerType,
    verificationStatus,
    page,
    reloadKey,
    doctorsRequestKey,
    doctorsQueryKey,
  ])

  const refresh = useCallback(() => setReloadKey((value) => value + 1), [])
  useRefreshOnFocus(refresh)

  const handleQueryChange = (next: AnalyticsRangeQuery) => {
    setQuery(next)
    setPage(1)
  }

  return (
    <div className="space-y-5">
      <Card className="rounded-3xl">
        <CardHeader className="gap-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1">
              <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight text-foreground">
                <BarChart3 className="size-4.5 text-primary" />
                Platform analytics
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Monitor platform-wide accounts, provider verification,
                appointment activity, verified payment revenue and provider
                performance. All metrics are aggregated server-side and contain
                no patient-sensitive details.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={refresh}
              disabled={anyLoading}
            >
              <RefreshCw className={cn(anyLoading && "animate-spin")} />
              Refresh
            </Button>
          </div>
          <div className="flex items-start gap-2 rounded-xl border border-border/70 bg-muted/30 px-3.5 py-2.5 text-xs leading-relaxed text-muted-foreground">
            <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-primary" />
            <span>
              Appointment metrics use the appointment start date; revenue uses
              the successful payment paid date (UTC calendar days). Revenue
              includes only verified paid transactions, counted once per
              appointment, and hidden reviews are excluded from ratings.
            </span>
          </div>
        </CardHeader>
      </Card>

      <AnalyticsRangeFilter
        value={query}
        rangeInfo={overview?.range ?? null}
        onChange={handleQueryChange}
      />

      {overviewLoading ? (
        <OverviewSectionsSkeleton />
      ) : overviewError ? (
        <ErrorState
          title="Unable to load platform analytics"
          message={overviewError}
          onRetry={() => {
            setOverviewError(null)
            setOverviewLoadedRangeKey(null)
            refresh()
          }}
        />
      ) : overview ? (
        <OverviewSections data={overview} />
      ) : null}

      <RevenueBreakdownCard
        revenue={revenue}
        loading={revenueLoading}
        error={revenueError}
        onRetry={() => {
          setRevenueError(null)
          setRevenueLoadedRangeKey(null)
          refresh()
        }}
      />

      <ProviderPerformanceCard
        providers={providers}
        pagination={pagination}
        providerType={providerType}
        verificationStatus={verificationStatus}
        loading={doctorsLoading}
        error={doctorsError}
        onProviderTypeChange={(value) => {
          setProviderType(value)
          setPage(1)
        }}
        onVerificationChange={(value) => {
          setVerificationStatus(value)
          setPage(1)
        }}
        onPageChange={(nextPage) => {
          setPage(nextPage)
          window.scrollTo({ top: 0, behavior: "smooth" })
        }}
        onRetry={() => {
          setDoctorsError(null)
          setDoctorsLoadedQueryKey(null)
          refresh()
        }}
      />
    </div>
  )
}
