"use client"

import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { PageHeader } from "@/components/shared/page-header"
import { Pagination } from "@/components/shared/pagination"
import { PrescriptionDetailDialog } from "@/components/shared/prescription-detail-dialog"
import { AppointmentStatusBadge, PaymentStatusBadge } from "@/components/shared/status-badge"
import { ReviewDialog } from "@/components/reviews/review-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { ApiClientError } from "@/lib/api"
import { cancelMyAppointment, fetchMyAppointments } from "@/lib/appointments"
import {
  APPOINTMENT_STATUS_LABELS,
  CONSULTATION_MODE_LABELS,
  formatCountdown,
  formatDateOnly,
  formatDateTime,
  formatFee,
  formatPaymentAmount,
  formatTimeRange,
  getInitials,
} from "@/lib/format"
import { createCheckoutSession } from "@/lib/payments"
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
  CreditCard,
  Eye,
  FileText,
  Inbox,
  MapPin,
  MessageSquareText,
  RefreshCw,
  Star,
  Stethoscope,
  UserX,
  Video,
  XCircle,
} from "lucide-react"
import Link from "next/link"
import { useEffect, useRef, useState } from "react"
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

function cancelledByLabel(value: Appointment["cancelledBy"]): string {
  if (value === "patient") return "by you"
  if (value === "operator") return "by the provider"
  if (value === "system") return "automatically"
  return "by the provider"
}

function AppointmentsSkeleton() {
  return (
    <>
      <div
        className="hidden overflow-x-auto rounded-2xl border border-border/70 md:block"
        role="status"
        aria-label="Loading appointments"
      >
        <div className="min-w-[760px] space-y-3 p-4">
          <div className="grid grid-cols-[1.5fr_1.1fr_0.8fr_0.8fr_1.1fr_104px] gap-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <Skeleton key={item} className="h-4 w-20" />
            ))}
          </div>
          {[1, 2, 3, 4, 5].map((item) => (
            <div
              key={item}
              className="grid grid-cols-[1.5fr_1.1fr_0.8fr_0.8fr_1.1fr_104px] items-center gap-3 border-t border-border/60 py-3"
            >
              <Skeleton className="h-10 w-44" />
              <Skeleton className="h-10 w-28" />
              <Skeleton className="h-8 w-20" />
              <Skeleton className="h-6 w-20" />
              <Skeleton className="h-10 w-28" />
              <Skeleton className="h-8 w-24" />
            </div>
          ))}
        </div>
      </div>
      <div
        className="grid gap-3 md:hidden"
        role="status"
        aria-label="Loading appointments"
      >
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="space-y-3 rounded-2xl border border-border/70 bg-card p-4"
          >
            <Skeleton className="h-5 w-44" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-8 w-28" />
          </div>
        ))}
      </div>
    </>
  )
}

function AppointmentProviderSummary({
  appointment,
}: {
  appointment: Appointment
}) {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <span
        className={cn(
          "inline-flex size-10 shrink-0 items-center justify-center rounded-xl font-bold text-white",
          appointment.provider.providerType === "doctor"
            ? "bg-gradient-to-br from-brand-teal to-primary-strong dark:text-brand-deep"
            : "bg-gradient-to-br from-brand-deep to-primary dark:to-brand-deep"
        )}
      >
        {appointment.provider.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={appointment.provider.image}
            alt=""
            className="size-10 rounded-xl object-cover"
          />
        ) : appointment.provider.providerType === "doctor" ? (
          <span>{getInitials(appointment.provider.name)}</span>
        ) : (
          <Building2 className="size-5" />
        )}
      </span>
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-foreground">
          {appointment.provider.name}
        </p>
        <p className="truncate text-xs text-muted-foreground">
          {appointment.provider.providerType === "doctor" ? "Doctor" : "Clinic"}
          {appointment.department
            ? ` · ${appointment.department.name}`
            : appointment.provider.providerType === "doctor"
              ? " · General consultation"
              : ""}
          {appointment.clinic ? ` · ${appointment.clinic.name}` : ""}
        </p>
        <p className="mt-0.5 font-mono text-[10px] text-muted-foreground">
          {appointment.code}
        </p>
      </div>
    </div>
  )
}

function getPaymentDescription(
  appointment: Appointment,
  remainingMs: number | null,
  deadlinePassed: boolean
): string {
  if (appointment.paymentStatus === "paid") {
    return `Payment confirmed${appointment.paidAt ? ` on ${formatDateTime(appointment.paidAt)}` : ""}. A receipt is available in Payment History.`
  }
  if (appointment.paymentStatus === "expired") {
    return "The 15-minute payment window expired and the appointment was cancelled automatically. The slot was released."
  }
  if (appointment.paymentStatus === "failed") {
    return "Your last payment attempt failed. You can retry before the deadline."
  }
  if (appointment.status === "cancelled") {
    return "This appointment was cancelled before payment was completed."
  }
  if (deadlinePassed) {
    return "The payment window has expired. Refreshing the latest appointment status..."
  }
  if (remainingMs !== null) {
    return `Complete payment of ${formatPaymentAmount(appointment.consultationFee)} before the countdown ends.`
  }
  return `Pay ${formatPaymentAmount(appointment.consultationFee)} to confirm this appointment. The 15-minute payment window starts when checkout opens.`
}

function AppointmentPaymentSummary({
  appointment,
  remainingMs,
  deadlinePassed,
}: {
  appointment: Appointment
  remainingMs: number | null
  deadlinePassed: boolean
}) {
  return (
    <div className="min-w-0 space-y-1">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <PaymentStatusBadge status={appointment.paymentStatus} />
        <span className="text-xs font-semibold text-foreground">
          {formatPaymentAmount(
            appointment.consultationFee,
            appointment.paymentCurrency
          )}
        </span>
      </div>
      {appointment.paymentStatus === "unpaid" &&
      remainingMs !== null &&
      !deadlinePassed ? (
        <p className="font-mono text-[11px] font-semibold text-amber-700 dark:text-amber-300">
          Pay within {formatCountdown(remainingMs)}
        </p>
      ) : null}
      <p
        className="line-clamp-2 max-w-56 text-xs leading-snug text-muted-foreground"
        title={getPaymentDescription(appointment, remainingMs, deadlinePassed)}
      >
        {getPaymentDescription(appointment, remainingMs, deadlinePassed)}
      </p>
      {appointment.paymentStatus === "unpaid" &&
      appointment.status !== "cancelled" &&
      appointment.canPay &&
      appointment.latestTransactionId ? (
        <p className="text-[10px] text-muted-foreground">
          Retry is available until the deadline.
        </p>
      ) : null}
    </div>
  )
}

function AppointmentActions({
  appointment,
  compact,
  deadlinePassed,
  paying,
  onView,
  onPay,
  onCancel,
}: {
  appointment: Appointment
  compact: boolean
  deadlinePassed: boolean
  paying: boolean
  onView: () => void
  onPay: () => void
  onCancel: () => void
}) {
  const size = compact ? "icon-xs" : "sm"

  return (
    <div className={cn("flex items-center gap-1.5", compact ? "justify-end" : "flex-wrap")}>
      <Button
        variant="outline"
        size={size}
        aria-label="View appointment details"
        title="View details"
        onClick={onView}
      >
        <Eye />
        {!compact ? "View details" : null}
      </Button>
      {appointment.paymentStatus === "unpaid" &&
      appointment.status !== "cancelled" &&
      appointment.canPay ? (
        <Button
          size={size}
          aria-label={deadlinePassed ? "Payment window expired" : "Pay now"}
          title={deadlinePassed ? "Payment window expired" : "Pay now"}
          onClick={onPay}
          disabled={deadlinePassed || paying}
        >
          {paying ? <RefreshCw className="animate-spin" /> : <CreditCard />}
          {!compact ? (paying ? "Opening checkout" : "Pay now") : null}
        </Button>
      ) : null}
      {appointment.status === "pending" && appointment.canCancel ? (
        <Button
          variant="destructive"
          size={size}
          aria-label="Cancel appointment"
          title="Cancel appointment"
          onClick={onCancel}
        >
          <CalendarX />
          {!compact ? "Cancel" : null}
        </Button>
      ) : null}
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
  const [nowMs, setNowMs] = useState(() => Date.now())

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
        setNowMs(Date.now())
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

  const expiredHandledRef = useRef<Set<string>>(new Set())

  useEffect(() => {
    const hasCountdown = appointments.some(
      (appointment) =>
        appointment.paymentStatus === "unpaid" &&
        appointment.paymentDeadline &&
        appointment.canPay
    )
    if (!hasCountdown) return
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [appointments])

  useEffect(() => {
    let shouldRefresh = false
    for (const appointment of appointments) {
      if (appointment.paymentStatus !== "unpaid" || !appointment.paymentDeadline) {
        expiredHandledRef.current.delete(appointment.id)
        continue
      }
      const deadlinePassed =
        new Date(appointment.paymentDeadline).getTime() <= nowMs
      if (
        deadlinePassed &&
        appointment.canPay &&
        !expiredHandledRef.current.has(appointment.id)
      ) {
        expiredHandledRef.current.add(appointment.id)
        shouldRefresh = true
      }
    }
    if (shouldRefresh) queueMicrotask(() => refresh())
  }, [appointments, nowMs])

  const [payingId, setPayingId] = useState<string | null>(null)

  const handlePayNow = async (appointment: Appointment) => {
    if (payingId) return
    setPayingId(appointment.id)
    try {
      const session = await createCheckoutSession(appointment.id)
      toast.success("Redirecting to secure checkout", {
        description: `Complete payment for ${appointment.code} before the payment window closes.`,
      })
      window.location.assign(session.checkoutUrl)
    } catch (err) {
      toast.error("Unable to start payment", {
        description:
          err instanceof ApiClientError
            ? err.message
            : "Please try again in a moment.",
      })
      setPayingId(null)
      refresh()
    }
  }

  const [detailTarget, setDetailTarget] = useState<Appointment | null>(null)
  const [cancelTarget, setCancelTarget] = useState<Appointment | null>(null)
  const [cancelBusy, setCancelBusy] = useState(false)
  const [prescriptionViewId, setPrescriptionViewId] = useState<string | null>(
    null
  )
  const [reviewTarget, setReviewTarget] = useState<Appointment | null>(null)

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
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href="/prescriptions" />}
            >
              <FileText />
              Prescriptions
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
                        ? "bg-gradient-to-br from-brand-teal to-primary-strong text-white shadow-soft dark:text-brand-deep"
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
          <div className="hidden overflow-x-auto rounded-2xl border border-border/70 bg-card md:block">
            <Table className="min-w-[820px]">
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[190px]">Doctor / clinic</TableHead>
                  <TableHead className="w-[140px]">Date &amp; time</TableHead>
                  <TableHead className="w-[115px]">Appointment type</TableHead>
                  <TableHead className="w-[105px]">Status</TableHead>
                  <TableHead className="w-[205px]">Payment</TableHead>
                  <TableHead className="w-[120px] text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {appointments.map((appointment) => {
                  const deadlineMs = appointment.paymentDeadline
                    ? new Date(appointment.paymentDeadline).getTime()
                    : null
                  const remainingMs =
                    deadlineMs !== null ? Math.max(0, deadlineMs - nowMs) : null
                  const deadlinePassed =
                    deadlineMs !== null && deadlineMs <= nowMs
                  return (
                    <TableRow key={appointment.id}>
                      <TableCell>
                        <AppointmentProviderSummary appointment={appointment} />
                      </TableCell>
                      <TableCell>
                        <p className="text-sm font-semibold text-foreground">
                          {formatDateOnly(appointment.date, { weekday: true })}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {formatTimeRange(
                            appointment.startTime,
                            appointment.endTime
                          )}
                        </p>
                      </TableCell>
                      <TableCell>
                        <p className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                          {appointment.mode === "online" ? (
                            <Video className="size-3.5 text-primary" />
                          ) : (
                            <MapPin className="size-3.5 text-primary" />
                          )}
                          {CONSULTATION_MODE_LABELS[appointment.mode]}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {formatFee(appointment.consultationFee)}
                        </p>
                      </TableCell>
                      <TableCell>
                        <AppointmentStatusBadge status={appointment.status} />
                      </TableCell>
                      <TableCell>
                        <AppointmentPaymentSummary
                          appointment={appointment}
                          remainingMs={remainingMs}
                          deadlinePassed={deadlinePassed}
                        />
                      </TableCell>
                      <TableCell className="text-right">
                        <AppointmentActions
                          appointment={appointment}
                          compact
                          deadlinePassed={deadlinePassed}
                          paying={payingId === appointment.id}
                          onView={() => setDetailTarget(appointment)}
                          onPay={() => void handlePayNow(appointment)}
                          onCancel={() => setCancelTarget(appointment)}
                        />
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>

          <div className="grid gap-3 md:hidden">
            {appointments.map((appointment) => {
              const deadlineMs = appointment.paymentDeadline
                ? new Date(appointment.paymentDeadline).getTime()
                : null
              const remainingMs =
                deadlineMs !== null ? Math.max(0, deadlineMs - nowMs) : null
              const deadlinePassed = deadlineMs !== null && deadlineMs <= nowMs
              return (
                <Card key={appointment.id} className="rounded-2xl">
                  <CardHeader className="gap-3 p-4 pb-0">
                    <div className="flex items-start justify-between gap-2">
                      <AppointmentProviderSummary appointment={appointment} />
                      <AppointmentStatusBadge status={appointment.status} />
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3 p-4">
                    <div className="grid grid-cols-2 gap-2">
                      <div className="rounded-xl bg-muted/30 px-3 py-2">
                        <p className="text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">
                          Date &amp; time
                        </p>
                        <p className="mt-1 text-xs font-semibold text-foreground">
                          {formatDateOnly(appointment.date, {
                            weekday: true,
                          })}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatTimeRange(
                            appointment.startTime,
                            appointment.endTime
                          )}
                        </p>
                      </div>
                      <div className="rounded-xl bg-muted/30 px-3 py-2">
                        <p className="text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">
                          Type &amp; fee
                        </p>
                        <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-foreground">
                          {appointment.mode === "online" ? (
                            <Video className="size-3.5 text-primary" />
                          ) : (
                            <MapPin className="size-3.5 text-primary" />
                          )}
                          {CONSULTATION_MODE_LABELS[appointment.mode]}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatFee(appointment.consultationFee)}
                        </p>
                      </div>
                      <div className="col-span-2 rounded-xl bg-muted/30 px-3 py-2">
                        <AppointmentPaymentSummary
                          appointment={appointment}
                          remainingMs={remainingMs}
                          deadlinePassed={deadlinePassed}
                        />
                      </div>
                    </div>
                    {appointment.status === "cancelled" ? (
                      <p className="text-xs text-destructive">
                        Cancelled {cancelledByLabel(appointment.cancelledBy)}.{" "}
                        {appointment.cancellationReason ??
                          "No reason was provided."}
                      </p>
                    ) : null}
                    <div className="border-t border-border/60 pt-3">
                      <AppointmentActions
                        appointment={appointment}
                        compact={false}
                        deadlinePassed={deadlinePassed}
                        paying={payingId === appointment.id}
                        onView={() => setDetailTarget(appointment)}
                        onPay={() => void handlePayNow(appointment)}
                        onCancel={() => setCancelTarget(appointment)}
                      />
                    </div>
                  </CardContent>
                </Card>
              )
            })}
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
                  <PaymentStatusBadge status={detailTarget.paymentStatus} />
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
                      Cancelled {cancelledByLabel(detailTarget.cancelledBy)}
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
                {detailTarget.prescription ? (
                  <Button
                    variant="outline"
                    onClick={() => {
                      const id = detailTarget.prescription?.id ?? null
                      setDetailTarget(null)
                      setPrescriptionViewId(id)
                    }}
                  >
                    <FileText />
                    Prescription
                  </Button>
                ) : null}
                {detailTarget.status === "completed" &&
                detailTarget.provider.providerType === "doctor" ? (
                  <Button
                    variant={detailTarget.review ? "outline" : "default"}
                    onClick={() => {
                      setReviewTarget(detailTarget)
                      setDetailTarget(null)
                    }}
                  >
                    {detailTarget.review ? (
                      <Star className="fill-amber-400 text-amber-400" />
                    ) : (
                      <MessageSquareText />
                    )}
                    {detailTarget.review
                      ? `Edit review (${detailTarget.review.rating}/5)`
                      : "Write review"}
                  </Button>
                ) : null}
                {detailTarget.status === "pending" && detailTarget.canCancel ? (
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

      <PrescriptionDetailDialog
        open={Boolean(prescriptionViewId)}
        onOpenChange={(open) => {
          if (!open) setPrescriptionViewId(null)
        }}
        prescriptionId={prescriptionViewId}
      />

      {reviewTarget ? (
        <ReviewDialog
          appointment={reviewTarget}
          onClose={() => setReviewTarget(null)}
          onSaved={refresh}
        />
      ) : null}
    </div>
  )
}
