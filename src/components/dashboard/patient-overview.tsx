"use client"

import { MetricCard } from "@/components/analytics/metric-card"
import { StatusDonut } from "@/components/analytics/analytics-charts"
import { ErrorState } from "@/components/shared/error-state"
import { PageHeader } from "@/components/shared/page-header"
import { AppointmentStatusBadge, PaymentStatusBadge } from "@/components/shared/status-badge"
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
import { fetchMyAppointments } from "@/lib/appointments"
import { formatPaymentAmount } from "@/lib/format"
import { fetchMyTransactions } from "@/lib/payments"
import { fetchMyPrescriptions } from "@/lib/prescriptions"
import type { Appointment, AppointmentStatus } from "@/types/appointments"
import type { Transaction } from "@/types/payments"
import type { Prescription } from "@/types/prescriptions"
import {
  ArrowRight,
  CalendarCheck2,
  CalendarDays,
  Clock3,
  FileText,
  RefreshCw,
  Stethoscope,
  Wallet,
} from "lucide-react"
import Link from "next/link"
import { useCallback, useEffect, useState } from "react"

const STATUSES: AppointmentStatus[] = [
  "pending",
  "confirmed",
  "in-progress",
  "completed",
  "cancelled",
  "no-show",
]

interface PatientOverviewData {
  statusCounts: Array<{ status: AppointmentStatus; count: number }>
  upcoming: Appointment[]
  upcomingTotal: number
  prescriptions: Prescription[]
  transactions: Transaction[]
}

function formatAppointmentTime(appointment: Appointment) {
  const date = new Date(`${appointment.date}T${appointment.startTime}:00`)
  if (Number.isNaN(date.getTime())) return `${appointment.date} · ${appointment.startTime}`
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date)
}

function OverviewSkeleton() {
  return (
    <div className="space-y-5" role="status" aria-label="Loading patient overview">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {Array.from({ length: 5 }, (_, index) => (
          <Skeleton key={index} className="h-32 rounded-3xl" />
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <Skeleton className="h-72 rounded-3xl" />
        <Skeleton className="h-72 rounded-3xl" />
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <Skeleton className="h-56 rounded-3xl" />
        <Skeleton className="h-56 rounded-3xl" />
      </div>
    </div>
  )
}

export function PatientOverview() {
  const [data, setData] = useState<PatientOverviewData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let active = true
    const load = async () => {
      try {
        const [
          statusPages,
          upcomingPending,
          upcomingConfirmed,
          prescriptionPage,
          transactionPage,
        ] =
          await Promise.all([
            Promise.all(
              STATUSES.map(async (status) => {
                const result = await fetchMyAppointments({
                  status,
                  scope: "all",
                  page: 1,
                  pageSize: 1,
                })
                return { status, count: result.pagination.total }
              })
            ),
            fetchMyAppointments({
              status: "pending",
              scope: "upcoming",
              page: 1,
              pageSize: 24,
            }),
            fetchMyAppointments({
              status: "confirmed",
              scope: "upcoming",
              page: 1,
              pageSize: 24,
            }),
            fetchMyPrescriptions({ page: 1, pageSize: 3 }),
            fetchMyTransactions({ page: 1, pageSize: 3 }),
          ])
        if (!active) return
        setData({
          statusCounts: statusPages,
          upcoming: [...upcomingPending.appointments, ...upcomingConfirmed.appointments]
            .sort((left, right) =>
              `${left.date}T${left.startTime}`.localeCompare(
                `${right.date}T${right.startTime}`
              )
            )
            .slice(0, 4),
          upcomingTotal:
            upcomingPending.pagination.total +
            upcomingConfirmed.pagination.total,
          prescriptions: prescriptionPage.prescriptions,
          transactions: transactionPage.transactions,
        })
        setError(null)
      } catch (cause) {
        if (!active) return
        setData(null)
        setError(
          cause instanceof Error
            ? cause.message
            : "Unable to load your care overview."
        )
      } finally {
        if (active) setLoading(false)
      }
    }
    void load()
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
          eyebrow="Patient overview"
          title="Your care, organized"
          description="Appointments, prescriptions and payments in one place."
          icon={CalendarCheck2}
        />
        <ErrorState
          title="Unable to load your care overview"
          message={error ?? "Your dashboard data is unavailable."}
          onRetry={refresh}
        />
      </div>
    )
  }

  const countFor = (status: AppointmentStatus) =>
    data.statusCounts.find((item) => item.status === status)?.count ?? 0
  const totalAppointments = data.statusCounts.reduce(
    (sum, item) => sum + item.count,
    0
  )

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Patient overview"
        title="Your care, organized"
        description="A clear snapshot of your appointments, prescriptions and recent payments."
        icon={CalendarCheck2}
        actions={
          <Button variant="outline" onClick={refresh} disabled={loading}>
            <RefreshCw />
            Refresh
          </Button>
        }
      />

      <section
        aria-label="Patient appointment summary"
        className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5"
      >
        <MetricCard
          icon={CalendarDays}
          label="Total appointments"
          value={String(totalAppointments)}
          hint="Across all appointment statuses"
        />
        <MetricCard
          icon={Clock3}
          label="Upcoming"
          value={String(data.upcomingTotal)}
          hint="Scheduled for a future date"
          tone="info"
        />
        <MetricCard
          icon={Clock3}
          label="Pending"
          value={String(countFor("pending"))}
          hint="Awaiting provider confirmation"
          tone="warning"
        />
        <MetricCard
          icon={CalendarCheck2}
          label="Confirmed"
          value={String(countFor("confirmed"))}
          hint="Confirmed by your care team"
          tone="success"
        />
        <MetricCard
          icon={FileText}
          label="Completed"
          value={String(countFor("completed"))}
          hint="Completed appointments"
          tone="violet"
        />
      </section>

      <section
        aria-label="Patient quick actions"
        className="relative overflow-hidden rounded-3xl bg-brand-deep p-5 text-white shadow-lift sm:p-6"
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-br from-brand-deep via-primary-strong to-primary dark:via-brand-deep dark:to-brand-deep" />
          <div className="absolute -top-20 right-8 size-56 rounded-full bg-brand-sky/20 blur-3xl" />
        </div>
        <div className="relative flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
          <div className="max-w-xl">
            <p className="text-[11px] font-bold tracking-[0.16em] text-white/60 uppercase">
              Your next step
            </p>
            <h2 className="mt-1 text-xl font-extrabold tracking-tight sm:text-2xl">
              Keep your care moving forward
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-white/75">
              Find a verified clinician or pick up where you left off with your care records.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button nativeButton={false} render={<Link href="/doctors" />}>
              <Stethoscope />
              Find doctors
              <ArrowRight />
            </Button>
            <Button
              variant="outline"
              className="border-white/25 bg-white/10 text-white hover:bg-white/15"
              nativeButton={false}
              render={<Link href="/appointments" />}
            >
              <CalendarDays />
              My appointments
            </Button>
            <Button
              variant="outline"
              className="border-white/25 bg-white/10 text-white hover:bg-white/15"
              nativeButton={false}
              render={<Link href="/prescriptions" />}
            >
              <FileText />
              Prescriptions
            </Button>
          </div>
        </div>
      </section>

      <div className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
        <Card className="rounded-3xl">
          <CardHeader>
            <CardTitle>Appointment status</CardTitle>
            <CardDescription>
              Your complete appointment history, grouped by current status.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <StatusDonut items={data.statusCounts} />
          </CardContent>
        </Card>

        <Card className="rounded-3xl">
          <CardHeader className="flex flex-row items-start justify-between gap-3">
            <div>
              <CardTitle>Upcoming appointments</CardTitle>
              <CardDescription>
                Your next scheduled visits and their latest status.
              </CardDescription>
            </div>
            <Button
              variant="ghost"
              size="sm"
              nativeButton={false}
              render={<Link href="/appointments" />}
            >
              View all
              <ArrowRight />
            </Button>
          </CardHeader>
          <CardContent>
            {data.upcoming.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border/70 bg-muted/20 px-4 py-8 text-center">
                <CalendarDays className="mx-auto size-6 text-muted-foreground" />
                <p className="mt-2 text-sm font-semibold">No upcoming appointments</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Your future appointments will appear here.
                </p>
                <Button
                  className="mt-4"
                  size="sm"
                  nativeButton={false}
                  render={<Link href="/doctors" />}
                >
                  Find a doctor
                </Button>
              </div>
            ) : (
              <ul className="space-y-2.5">
                {data.upcoming.map((appointment) => (
                  <li
                    key={appointment.id}
                    className="flex flex-col gap-3 rounded-2xl border border-border/60 bg-muted/20 p-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary-strong">
                        <Stethoscope className="size-4.5" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-foreground">
                          {appointment.provider.name}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {formatAppointmentTime(appointment)}
                          {appointment.department
                            ? ` · ${appointment.department.name}`
                            : ""}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-2 sm:justify-end">
                      <AppointmentStatusBadge status={appointment.status} />
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`View appointment with ${appointment.provider.name}`}
                        nativeButton={false}
                        render={<Link href="/appointments" />}
                      >
                        <ArrowRight />
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="rounded-3xl">
          <CardHeader className="flex flex-row items-start justify-between gap-3">
            <div>
              <CardTitle>Recent prescriptions</CardTitle>
              <CardDescription>Your latest care instructions.</CardDescription>
            </div>
            <Button
              variant="ghost"
              size="sm"
              nativeButton={false}
              render={<Link href="/prescriptions" />}
            >
              All prescriptions
              <ArrowRight />
            </Button>
          </CardHeader>
          <CardContent>
            {data.prescriptions.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-border/70 bg-muted/20 px-4 py-7 text-center text-sm text-muted-foreground">
                Prescriptions from your completed visits will appear here.
              </p>
            ) : (
              <ul className="divide-y divide-border/60">
                {data.prescriptions.map((prescription) => (
                  <li key={prescription.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                    <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-success/12 text-success">
                      <FileText className="size-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">
                        {prescription.doctorName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {prescription.diagnosis} · {prescription.medicines.length} medicine
                        {prescription.medicines.length === 1 ? "" : "s"}
                      </p>
                    </div>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {new Date(prescription.createdAt).toLocaleDateString()}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-3xl">
          <CardHeader className="flex flex-row items-start justify-between gap-3">
            <div>
              <CardTitle>Recent payments</CardTitle>
              <CardDescription>Your latest appointment transactions.</CardDescription>
            </div>
            <Button
              variant="ghost"
              size="sm"
              nativeButton={false}
              render={<Link href="/payment-history" />}
            >
              Payment history
              <ArrowRight />
            </Button>
          </CardHeader>
          <CardContent>
            {data.transactions.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-border/70 bg-muted/20 px-4 py-7 text-center text-sm text-muted-foreground">
                Your appointment payments will appear here.
              </p>
            ) : (
              <ul className="divide-y divide-border/60">
                {data.transactions.map((transaction) => (
                  <li key={transaction.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                    <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-info/12 text-info">
                      <Wallet className="size-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">
                        {transaction.providerName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatPaymentAmount(transaction.amount, transaction.currency)} ·{" "}
                        {new Date(transaction.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <PaymentStatusBadge status={transaction.status} />
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
