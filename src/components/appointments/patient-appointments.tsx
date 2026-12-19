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
import {
  createCheckoutSession,
  downloadPaymentReceipt,
  fetchMyTransactions,
} from "@/lib/payments"
import type {
  Appointment,
  AppointmentScope,
  AppointmentStatus,
  AppointmentStatusFilter,
} from "@/types/appointments"
import type { PaginationMeta } from "@/types/catalog"
import type {
  PaymentStatusFilter,
  Transaction,
} from "@/types/payments"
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
  Download,
  Eye,
  FileText,
  Inbox,
  MapPin,
  MessageSquareText,
  RefreshCw,
  ReceiptText,
  Star,
  Stethoscope,
  UserX,
  Video,
  Wallet,
  XCircle,
} from "lucide-react"
import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"

const PAGE_SIZE = 9
const HISTORY_PAGE_SIZE = 6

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

const PAYMENT_FILTERS: Array<{ value: PaymentStatusFilter; label: string }> = [
  { value: "all", label: "All payment statuses" },
  { value: "unpaid", label: "Unpaid" },
  { value: "paid", label: "Paid" },
  { value: "failed", label: "Failed" },
  { value: "expired", label: "Expired" },
]

function cancelledByLabel(value: Appointment["cancelledBy"]): string {
  if (value === "patient") return "by you"
  if (value === "operator") return "by the provider"
  if (value === "system") return "automatically"
  return "by the provider"
}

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

  const [historyStatus, setHistoryStatus] =
    useState<PaymentStatusFilter>("all")
  const [historyPage, setHistoryPage] = useState(1)
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [historyPagination, setHistoryPagination] = useState<PaginationMeta>({
    total: 0,
    page: 1,
    pageSize: HISTORY_PAGE_SIZE,
    totalPages: 0,
  })
  const [historyLoadedKey, setHistoryLoadedKey] = useState<string | null>(null)
  const [historyError, setHistoryError] = useState<string | null>(null)
  const [downloadingId, setDownloadingId] = useState<string | null>(null)

  const historyRequestKey = `${historyStatus}|${historyPage}|${reloadKey}`
  const historyLoading = historyLoadedKey !== historyRequestKey

  useEffect(() => {
    let active = true
    fetchMyTransactions({
      status: historyStatus,
      page: historyPage,
      pageSize: HISTORY_PAGE_SIZE,
    })
      .then((data) => {
        if (!active) return
        setTransactions(data.transactions)
        setHistoryPagination(data.pagination)
        setHistoryError(null)
        setHistoryLoadedKey(historyRequestKey)
      })
      .catch((err) => {
        if (!active) return
        setTransactions([])
        setHistoryError(
          err instanceof ApiClientError
            ? err.message
            : "Unable to load your payment history."
        )
        setHistoryLoadedKey(historyRequestKey)
      })
    return () => {
      active = false
    }
  }, [historyStatus, historyPage, reloadKey, historyRequestKey])

  const handleDownloadReceipt = async (transaction: Transaction) => {
    setDownloadingId(transaction.id)
    try {
      await downloadPaymentReceipt(transaction.id, transaction.code)
      toast.success("Receipt downloaded", {
        description: `${transaction.code} receipt was saved to your device.`,
      })
    } catch (err) {
      toast.error("Unable to download receipt", {
        description:
          err instanceof ApiClientError
            ? err.message
            : "Please try again in a moment.",
      })
    } finally {
      setDownloadingId(null)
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
            {appointments.map((appointment) => {
              const deadlineMs = appointment.paymentDeadline
                ? new Date(appointment.paymentDeadline).getTime()
                : null
              const remainingMs =
                deadlineMs !== null ? Math.max(0, deadlineMs - nowMs) : null
              const deadlinePassed = deadlineMs !== null && deadlineMs <= nowMs
              const payable = appointment.canPay && !deadlinePassed
              return (
              <Card key={appointment.id} className="flex h-full flex-col rounded-3xl">
                <CardHeader className="gap-3 pb-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge
                      variant="outline"
                      className="font-mono text-[11px] font-bold tracking-wide text-primary-strong"
                    >
                      {appointment.code}
                    </Badge>
                    <div className="flex flex-wrap items-center gap-2">
                      <AppointmentStatusBadge status={appointment.status} />
                      <PaymentStatusBadge status={appointment.paymentStatus} />
                    </div>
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

                  <div
                    className={cn(
                      "rounded-xl border px-3.5 py-3 text-xs",
                      appointment.paymentStatus === "paid"
                        ? "border-emerald-500/25 bg-emerald-500/6"
                        : appointment.paymentStatus === "expired" ||
                            appointment.paymentStatus === "failed"
                          ? "border-destructive/25 bg-destructive/6"
                          : "border-amber-500/30 bg-amber-500/6"
                    )}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <CreditCard className="size-4 text-primary" />
                        <span className="font-semibold text-foreground">Payment</span>
                        <PaymentStatusBadge status={appointment.paymentStatus} />
                      </div>
                      {appointment.paymentStatus === "unpaid" &&
                      remainingMs !== null &&
                      !deadlinePassed ? (
                        <span
                          data-testid={`payment-countdown-${appointment.code}`}
                          className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 font-mono text-[11px] font-bold text-amber-700"
                        >
                          <Clock3 className="size-3.5" />
                          Pay within {formatCountdown(remainingMs)}
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-1.5 leading-relaxed text-muted-foreground">
                      {appointment.paymentStatus === "paid"
                        ? `Payment confirmed${appointment.paidAt ? ` on ${formatDateTime(appointment.paidAt)}` : ""}. A receipt is available in your payment history below.`
                        : appointment.paymentStatus === "expired"
                          ? "The 15-minute payment window expired and the appointment was cancelled automatically. The slot was released."
                          : appointment.paymentStatus === "failed"
                            ? "Your last payment attempt failed. You can retry before the deadline."
                            : appointment.status === "cancelled"
                              ? "This appointment was cancelled before payment was completed."
                              : deadlinePassed
                                ? "The payment window has expired. Refreshing the latest appointment status..."
                                : remainingMs !== null
                                  ? `Complete payment of ${formatPaymentAmount(appointment.consultationFee)} before the countdown ends.`
                                  : `Pay ${formatPaymentAmount(appointment.consultationFee)} to confirm this appointment. The 15-minute payment window starts when checkout opens.`}
                    </p>
                    {appointment.paymentStatus === "unpaid" &&
                    appointment.status !== "cancelled" &&
                    appointment.canPay ? (
                      <div className="mt-2.5 flex flex-wrap items-center gap-2">
                        <Button
                          size="sm"
                          onClick={() => void handlePayNow(appointment)}
                          disabled={!payable || payingId === appointment.id}
                        >
                          {payingId === appointment.id ? (
                            <RefreshCw className="animate-spin" />
                          ) : (
                            <CreditCard />
                          )}
                          {payingId === appointment.id
                            ? "Opening checkout..."
                            : deadlinePassed
                              ? "Payment window expired"
                              : appointment.paymentDeadline
                                ? "Pay now"
                                : "Pay now"}
                        </Button>
                        {appointment.latestTransactionId ? (
                          <span className="text-[11px] text-muted-foreground">
                            Retry is available until the deadline.
                          </span>
                        ) : null}
                      </div>
                    ) : null}
                  </div>

                  {appointment.status === "cancelled" ? (
                    <div className="rounded-xl border border-destructive/25 bg-destructive/6 px-3.5 py-2.5 text-xs leading-relaxed text-muted-foreground">
                      <span className="font-semibold text-destructive">
                        Cancelled {cancelledByLabel(appointment.cancelledBy)}.
                      </span>{" "}
                      {appointment.cancellationReason ?? "No reason was provided."}
                    </div>
                  ) : null}

                  <div className="mt-auto flex flex-wrap items-center justify-end gap-2 border-t border-border/60 pt-4">
                    {appointment.prescription ? (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          setPrescriptionViewId(
                            appointment.prescription?.id ?? null
                          )
                        }
                      >
                        <FileText />
                        Prescription
                      </Button>
                    ) : null}
                    {appointment.status === "completed" &&
                    appointment.provider.providerType === "doctor" ? (
                      appointment.review ? (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setReviewTarget(appointment)}
                        >
                          <Star className="fill-amber-400 text-amber-400" />
                          {appointment.review.rating}/5 · Edit review
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          onClick={() => setReviewTarget(appointment)}
                        >
                          <MessageSquareText />
                          Write review
                        </Button>
                      )
                    ) : null}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setDetailTarget(appointment)}
                    >
                      <Eye />
                      View details
                    </Button>
                    {appointment.status === "pending" && appointment.canCancel ? (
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

      {/* Payment history */}
      <Card className="rounded-3xl">
        <CardHeader className="gap-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1">
              <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight text-foreground">
                <ReceiptText className="size-4.5 text-primary" />
                Payment history
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Review every payment attempt for your appointments. Receipts are
                available once Stripe has verified a payment as successful.
              </p>
            </div>
            <div className="flex flex-wrap items-end gap-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="patient-payment-history-status"
                  className="sr-only"
                >
                  Payment status
                </label>
                <Select
                  id="patient-payment-history-status"
                  value={historyStatus}
                  aria-label="Filter payment history by status"
                  onChange={(event) => {
                    setHistoryStatus(event.target.value as PaymentStatusFilter)
                    setHistoryPage(1)
                  }}
                >
                  {PAYMENT_FILTERS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Select>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={refresh}
                disabled={historyLoading || loading}
              >
                <RefreshCw className={cn(historyLoading && "animate-spin")} />
                Refresh
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {historyLoading ? (
            <div
              className="space-y-3"
              role="status"
              aria-label="Loading payment history"
            >
              {[1, 2, 3].map((item) => (
                <Skeleton key={item} className="h-14 rounded-xl" />
              ))}
            </div>
          ) : historyError ? (
            <ErrorState
              title="Unable to load payment history"
              message={historyError}
              onRetry={() => {
                setHistoryError(null)
                setReloadKey((value) => value + 1)
              }}
            />
          ) : transactions.length === 0 ? (
            <EmptyState
              icon={ReceiptText}
              title="No payment records yet"
              description="Payment attempts and receipts for your appointments will appear here."
            />
          ) : (
            <div className="space-y-4">
              <div className="overflow-x-auto">
                <Table className="min-w-[760px]">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Transaction</TableHead>
                      <TableHead>Appointment</TableHead>
                      <TableHead>Provider</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Receipt</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {transactions.map((transaction) => (
                      <TableRow key={transaction.id}>
                        <TableCell>
                          <p className="font-mono text-xs font-bold tracking-wide text-primary-strong">
                            {transaction.code}
                          </p>
                          {transaction.failureReason ? (
                            <p className="mt-0.5 text-[11px] text-destructive">
                              {transaction.failureReason}
                            </p>
                          ) : null}
                        </TableCell>
                        <TableCell>
                          <p className="font-mono text-xs font-semibold text-foreground">
                            {transaction.appointmentCode}
                          </p>
                        </TableCell>
                        <TableCell className="text-sm text-foreground">
                          {transaction.providerName}
                        </TableCell>
                        <TableCell className="text-sm font-semibold text-foreground">
                          {formatPaymentAmount(
                            transaction.amount,
                            transaction.currency
                          )}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {formatDateTime(
                            transaction.paidAt ?? transaction.createdAt
                          )}
                        </TableCell>
                        <TableCell>
                          <PaymentStatusBadge status={transaction.status} />
                        </TableCell>
                        <TableCell className="text-right">
                          {transaction.status === "paid" ? (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                void handleDownloadReceipt(transaction)
                              }
                              disabled={downloadingId === transaction.id}
                            >
                              {downloadingId === transaction.id ? (
                                <RefreshCw className="animate-spin" />
                              ) : (
                                <Download />
                              )}
                              Receipt
                            </Button>
                          ) : (
                            <span className="text-xs text-muted-foreground">
                              —
                            </span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <Pagination
                pagination={historyPagination}
                onPageChange={(nextPage) => {
                  setHistoryPage(nextPage)
                  window.scrollTo({ top: 0, behavior: "smooth" })
                }}
                disabled={historyLoading}
              />
            </div>
          )}
        </CardContent>
      </Card>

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
