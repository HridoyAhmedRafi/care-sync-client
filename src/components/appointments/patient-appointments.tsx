"use client"

import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { PageHeader } from "@/components/shared/page-header"
import { Pagination } from "@/components/shared/pagination"
import { AppointmentStatusBadge } from "@/components/shared/status-badge"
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Select } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { ApiClientError } from "@/lib/api"
import { cancelMyAppointment, fetchMyAppointments } from "@/lib/appointments"
import {
  APPOINTMENT_STATUS_LABELS,
  CONSULTATION_MODE_LABELS,
  formatDateOnly,
  formatDateTime,
  formatFee,
  formatTimeRange,
  getInitials,
} from "@/lib/format"
import type {
  Appointment,
  AppointmentScope,
  AppointmentStatus,
  AppointmentStatusFilter,
} from "@/types/appointments"
import type { PaginationMeta } from "@/types/catalog"
import { cn } from "cn"
import {
  Activity,
  Building2,
  CalendarCheck,
  CalendarDays,
  CalendarX,
  CheckCircle2,
  Clock3,
  Eye,
  Inbox,
  MapPin,
  RefreshCw,
  Stethoscope,
  UserX,
  Video,
  Wallet,
  XCircle,
} from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"
import { toast } from "sonner"

const PAGE_SIZE = 9

const SCOPE_TABS: Array<{ value: AppointmentScope; label: string }> = [
  { value: "upcoming", label: "Upcoming" },
  { value: "past", label: "Past" },
  { value: "all", label: "All" },
]

const STATUS_FILTERS: Array<{ value: AppointmentStatusFilter; label: string }> = [
  { value: "all", label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "in-progress", label: "In progress" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
  { value: "no-show", label: "No-show" },
]

function AppointmentsSkeleton() {
  return (
    <div className="grid gap-4 lg:grid-cols-2" role="status" aria-label="Loading appointments">
      {[1, 2, 3, 4].map((item) => (
        <div key={item} className="space-y-4 rounded-3xl border border-border/70 bg-card p-5">
          <div className="flex items-center justify-between gap-3">
            <Skeleton className="h-5 w-32 rounded-full" />
            <Skeleton className="h-5 w-24 rounded-full" />
          </div>
          <div className="flex items-center gap-3">
            <Skeleton className="size-11 rounded-2xl" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-3 w-28" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Skeleton className="h-14 rounded-xl" />
            <Skeleton className="h-14 rounded-xl" />
            <Skeleton className="h-14 rounded-xl" />
            <Skeleton className="h-14 rounded-xl" />
          </div>
          <Skeleton className="ml-auto h-8 w-48 rounded-lg" />
        </div>
      ))}
    </div>
  )
}

function DetailItem({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof CalendarDays
  label: string
  value: string
}) {
  return (
    <div className="rounded-xl border border-border/60 bg-muted/25 px-3 py-2.5">
      <p className="flex items-center gap-1.5 text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">
        <Icon className="size-3.5 text-primary" />
        {label}
      </p>
      <p className="mt-1 text-sm font-semibold text-foreground">{value}</p>
    </div>
  )
}

export function PatientAppointments() {
  const [scope, setScope] = useState<AppointmentScope>("upcoming")
  const [status, setStatus] = useState<AppointmentStatusFilter>("all")
  const [page, setPage] = useState(1)
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [pagination, setPagination] = useState<PaginationMeta>({
    total: 0,
    page: 1,
    pageSize: PAGE_SIZE,
    totalPages: 0,
  })
  const [loadedKey, setLoadedKey] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  const requestKey = `${scope}|${status}|${page}|${reloadKey}`
  const loading = loadedKey !== requestKey

  useEffect(() => {
    let active = true
    fetchMyAppointments({ scope, status, page, pageSize: PAGE_SIZE })
      .then((data) => {
        if (!active) return
        setAppointments(data.appointments)
        setPagination(data.pagination)
        setError(null)
        setLoadedKey(requestKey)
      })
      .catch((err) => {
        if (!active) return
        setAppointments([])
        setError(
          err instanceof ApiClientError
            ? err.message
            : "Unable to load your appointments."
        )
        setLoadedKey(requestKey)
      })
    return () => {
      active = false
    }
  }, [scope, status, page, reloadKey, requestKey])

  const refresh = () => setReloadKey((value) => value + 1)

  const [detailTarget, setDetailTarget] = useState<Appointment | null>(null)
  const [cancelTarget, setCancelTarget] = useState<Appointment | null>(null)
  const [cancelBusy, setCancelBusy] = useState(false)

  const handleCancelConfirm = async () => {
    if (!cancelTarget) return
    setCancelBusy(true)
    try {
      await cancelMyAppointment(cancelTarget.id)
      toast.success("Appointment cancelled", {
        description: `${cancelTarget.code} was cancelled and the slot was released.`,
      })
      setCancelTarget(null)
      refresh()
    } catch (err) {
      toast.error("Could not cancel appointment", {
        description:
          err instanceof ApiClientError ? err.message : "Please try again.",
      })
      setCancelTarget(null)
      refresh()
    } finally {
      setCancelBusy(false)
    }
  }

  const hasActiveFilters = scope !== "upcoming" || status !== "all"

  const clearFilters = () => {
    setScope("upcoming")
    setStatus("all")
    setPage(1)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Care"
        title="My appointments"
        description="Track upcoming visits, review past appointments and cancel eligible bookings. Only you can see your appointments."
        icon={CalendarDays}
        actions={
          <>
            <Button variant="outline" onClick={refresh} disabled={loading}>
              <RefreshCw className={cn(loading && "animate-spin")} />
              Refresh
            </Button>
            <Button nativeButton={false} render={<Link href="/doctors" />}>
              <Stethoscope />
              Book appointment
            </Button>
          </>
        }
      />

      <Card className="rounded-3xl">
        <CardHeader className="gap-4">
          <div className="grid gap-3 sm:grid-cols-[1.4fr_1fr]">
            <div className="space-y-1.5">
              <p className="text-sm font-semibold text-foreground">Appointment period</p>
              <div className="flex flex-wrap gap-1.5 rounded-xl border border-border/70 bg-muted/30 p-1">
                {SCOPE_TABS.map((tab) => (
                  <button
                    key={tab.value}
                    type="button"
                    aria-pressed={scope === tab.value}
                    onClick={() => {
                      setScope(tab.value)
                      setPage(1)
                    }}
                    className={cn(
                      "flex-1 rounded-lg px-3 py-2 text-xs font-semibold transition-all outline-none focus-visible:ring-4 focus-visible:ring-primary/20",
                      scope === tab.value
                        ? "bg-gradient-to-br from-brand-teal to-primary-strong text-white shadow-soft"
                        : "text-muted-foreground hover:bg-card hover:text-foreground"
                    )}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-1.5">
              <label
                htmlFor="patient-status-filter"
                className="text-sm font-semibold text-foreground"
              >
                Status
              </label>
              <Select
                id="patient-status-filter"
                value={status}
                onChange={(event) => {
                  setStatus(event.target.value as AppointmentStatusFilter)
                  setPage(1)
                }}
              >
                {STATUS_FILTERS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            {loading
              ? "Loading appointments..."
              : `${pagination.total} appointment${pagination.total === 1 ? "" : "s"} match the current filters.`}
          </p>
        </CardHeader>
      </Card>

      {loading ? (
        <AppointmentsSkeleton />
      ) : error ? (
        <ErrorState
          title="Unable to load your appointments"
          message={error}
          onRetry={() => {
            setError(null)
            refresh()
          }}
        />
      ) : appointments.length === 0 ? (
        <EmptyState
          icon={hasActiveFilters ? Inbox : CalendarDays}
          title={
            hasActiveFilters
              ? "No appointments match these filters"
              : "You have no appointments yet"
          }
          description={
            hasActiveFilters
              ? "Try a different period or status filter to see your appointments."
              : "Find a verified doctor and book an available consultation slot to get started."
          }
          action={
            hasActiveFilters ? (
              <Button variant="outline" size="sm" onClick={clearFilters}>
                Clear filters
              </Button>
            ) : (
              <Button nativeButton={false} render={<Link href="/doctors" />}>
                <Stethoscope />
                Find a doctor
              </Button>
            )
          }
        />
      ) : (
        <>
          <div className="grid gap-4 lg:grid-cols-2">
            {appointments.map((appointment) => (
              <Card key={appointment.id} className="flex h-full flex-col rounded-3xl">
                <CardHeader className="gap-3 pb-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge
                      variant="outline"
                      className="font-mono text-[11px] font-bold tracking-wide text-primary-strong"
                    >
                      {appointment.code}
                    </Badge>
                    <AppointmentStatusBadge status={appointment.status} />
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={cn(
                        "inline-flex size-11 shrink-0 items-center justify-center rounded-2xl font-bold text-white shadow-soft",
                        appointment.provider.providerType === "doctor"
                          ? "bg-gradient-to-br from-brand-teal to-primary-strong"
                          : "bg-gradient-to-br from-brand-deep to-primary"
                      )}
                    >
                      {appointment.provider.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={appointment.provider.image}
                          alt={appointment.provider.name}
                          className="size-11 rounded-2xl object-cover"
                        />
                      ) : appointment.provider.providerType === "doctor" ? (
                        <span>{getInitials(appointment.provider.name)}</span>
                      ) : (
                        <Building2 className="size-5" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <CardTitle className="truncate text-base">
                        {appointment.provider.name}
                      </CardTitle>
                      <CardDescription className="mt-0.5 flex flex-wrap items-center gap-1.5">
                        <Badge variant="secondary" className="font-medium">
                          {appointment.provider.providerType === "doctor"
                            ? "Doctor"
                            : "Clinic"}
                        </Badge>
                        {appointment.department ? (
                          <Badge variant="outline" className="font-medium">
                            <Stethoscope />
                            {appointment.department.name}
                          </Badge>
                        ) : null}
                        {appointment.clinic ? (
                          <Badge variant="outline" className="font-medium">
                            <Building2 />
                            {appointment.clinic.name}
                          </Badge>
                        ) : null}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="flex flex-1 flex-col gap-4 pt-4">
                  <div className="grid grid-cols-2 gap-2">
                    <DetailItem
                      icon={CalendarDays}
                      label="Date"
                      value={formatDateOnly(appointment.date, { weekday: true })}
                    />
                    <DetailItem
                      icon={Clock3}
                      label="Time"
                      value={formatTimeRange(appointment.startTime, appointment.endTime)}
                    />
                    <DetailItem
                      icon={appointment.mode === "online" ? Video : MapPin}
                      label="Mode"
                      value={CONSULTATION_MODE_LABELS[appointment.mode]}
                    />
                    <DetailItem
                      icon={Wallet}
                      label="Consultation fee"
                      value={formatFee(appointment.consultationFee)}
                    />
                  </div>

                  {appointment.status === "cancelled" ? (
                    <div className="rounded-xl border border-destructive/25 bg-destructive/6 px-3.5 py-2.5 text-xs leading-relaxed text-muted-foreground">
                      <span className="font-semibold text-destructive">
                        Cancelled {appointment.cancelledBy === "patient" ? "by you" : "by the provider"}.
                      </span>{" "}
                      {appointment.cancellationReason ?? "No reason was provided."}
                    </div>
                  ) : null}

                  <div className="mt-auto flex flex-wrap items-center justify-end gap-2 border-t border-border/60 pt-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setDetailTarget(appointment)}
                    >
                      <Eye />
                      View details
                    </Button>
                    {appointment.canCancel ? (
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => setCancelTarget(appointment)}
                      >
                        <CalendarX />
                        Cancel appointment
                      </Button>
                    ) : null}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Pagination
            pagination={pagination}
            onPageChange={(nextPage) => {
              setPage(nextPage)
              window.scrollTo({ top: 0, behavior: "smooth" })
            }}
            disabled={loading}
          />
        </>
      )}

      {/* Detail dialog */}
      <Dialog
        open={Boolean(detailTarget)}
        onOpenChange={(open) => {
          if (!open) setDetailTarget(null)
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          {detailTarget ? (
            <>
              <DialogHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <AppointmentStatusBadge status={detailTarget.status} />
                  <Badge variant="outline" className="font-mono font-semibold">
                    {detailTarget.code}
                  </Badge>
                </div>
                <DialogTitle className="text-xl">
                  Appointment with {detailTarget.provider.name}
                </DialogTitle>
                <DialogDescription>
                  {formatDateOnly(detailTarget.date, { weekday: true })} ·{" "}
                  {formatTimeRange(detailTarget.startTime, detailTarget.endTime)}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-5">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-border/60 bg-muted/25 px-3.5 py-3">
                    <p className="text-[10px] font-bold tracking-wide text-muted-foreground uppercase">
                      Provider
                    </p>
                    <p className="mt-1 text-sm font-semibold text-foreground">
                      {detailTarget.provider.name}
                    </p>
                    {detailTarget.clinic ? (
                      <p className="text-xs text-muted-foreground">
                        {detailTarget.clinic.name}
                      </p>
                    ) : null}
                  </div>
                  <div className="rounded-xl border border-border/60 bg-muted/25 px-3.5 py-3">
                    <p className="text-[10px] font-bold tracking-wide text-muted-foreground uppercase">
                      Department
                    </p>
                    <p className="mt-1 text-sm font-semibold text-foreground">
                      {detailTarget.department?.name ?? "General consultation"}
                    </p>
                  </div>
                  <div className="rounded-xl border border-border/60 bg-muted/25 px-3.5 py-3">
                    <p className="text-[10px] font-bold tracking-wide text-muted-foreground uppercase">
                      Date &amp; time
                    </p>
                    <p className="mt-1 text-sm font-semibold text-foreground">
                      {formatDateOnly(detailTarget.date, { weekday: true })}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatTimeRange(detailTarget.startTime, detailTarget.endTime)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-border/60 bg-muted/25 px-3.5 py-3">
                    <p className="text-[10px] font-bold tracking-wide text-muted-foreground uppercase">
                      Mode &amp; fee
                    </p>
                    <p className="mt-1 flex flex-wrap items-center gap-2 text-sm font-semibold text-foreground">
                      {CONSULTATION_MODE_LABELS[detailTarget.mode]}
                      <span className="text-primary-strong">
                        {formatFee(detailTarget.consultationFee)}
                      </span>
                    </p>
                  </div>
                </div>

                {detailTarget.status === "cancelled" ? (
                  <div className="rounded-xl border border-destructive/25 bg-destructive/6 px-4 py-3 text-sm">
                    <p className="text-xs font-bold tracking-wide text-destructive uppercase">
                      Cancelled {detailTarget.cancelledBy === "patient" ? "by you" : "by the provider"}
                    </p>
                    <p className="mt-1 text-foreground">
                      {detailTarget.cancellationReason ?? "No reason was provided."}
                    </p>
                    {detailTarget.cancelledAt ? (
                      <p className="mt-1 text-xs text-muted-foreground">
                        {formatDateTime(detailTarget.cancelledAt)}
                      </p>
                    ) : null}
                  </div>
                ) : null}

                <div>
                  <h4 className="text-xs font-bold tracking-wide text-muted-foreground uppercase">
                    Status history
                  </h4>
                  <ol className="mt-2 space-y-2.5">
                    {[...detailTarget.statusHistory].reverse().map((event, index) => (
                      <li
                        key={`${event.status}-${event.changedAt}-${index}`}
                        className="flex items-start gap-3 rounded-xl border border-border/60 bg-card px-3.5 py-3"
                      >
                        <span className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary-strong">
                          {event.status === "pending" ? (
                            <Clock3 className="size-4" />
                          ) : event.status === "confirmed" ? (
                            <CalendarCheck className="size-4" />
                          ) : event.status === "in-progress" ? (
                            <Activity className="size-4" />
                          ) : event.status === "completed" ? (
                            <CheckCircle2 className="size-4" />
                          ) : event.status === "cancelled" ? (
                            <XCircle className="size-4" />
                          ) : (
                            <UserX className="size-4" />
                          )}
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-foreground">
                            {APPOINTMENT_STATUS_LABELS[event.status as AppointmentStatus]}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {formatDateTime(event.changedAt)}
                            {event.note ? ` — ${event.note}` : ""}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setDetailTarget(null)}>
                  Close
                </Button>
                {detailTarget.canCancel ? (
                  <Button
                    variant="destructive"
                    onClick={() => {
                      setDetailTarget(null)
                      setCancelTarget(detailTarget)
                    }}
                  >
                    <CalendarX />
                    Cancel appointment
                  </Button>
                ) : null}
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        onOpenChange={(open) => {
          if (!open && !cancelBusy) setCancelTarget(null)
        }}
        title="Cancel this appointment?"
        description={
          cancelTarget
            ? `Cancel your ${formatDateOnly(cancelTarget.date, { weekday: true })} appointment at ${formatTimeRange(cancelTarget.startTime, cancelTarget.endTime)} with ${cancelTarget.provider.name}? The slot will be released for other patients.`
            : ""
        }
        confirmLabel="Cancel appointment"
        cancelLabel="Keep appointment"
        variant="destructive"
        icon={CalendarX}
        loading={cancelBusy}
        onConfirm={() => void handleCancelConfirm()}
      />
    </div>
  )
}
