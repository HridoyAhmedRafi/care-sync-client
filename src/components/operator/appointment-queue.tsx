"use client"

import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { Spinner } from "@/components/shared/loading-state"
import { PageHeader } from "@/components/shared/page-header"
import { Pagination } from "@/components/shared/pagination"
import { PrescriptionDetailDialog } from "@/components/shared/prescription-detail-dialog"
import {
  AppointmentStatusBadge,
  PaymentStatusBadge,
} from "@/components/shared/status-badge"
import { PrescriptionIssueDialog } from "@/components/operator/prescription-issue-dialog"
import { useRefreshOnFocus } from "@/hooks/use-refresh-on-focus"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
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
import { Textarea } from "@/components/ui/textarea"
import { ApiClientError } from "@/lib/api"
import {
  fetchOperatorAppointmentMedicalContext,
  fetchOperatorAppointment,
  fetchOperatorAppointments,
  updateOperatorAppointmentStatus,
} from "@/lib/appointments"
import {
  APPOINTMENT_STATUS_LABELS,
  CONSULTATION_MODE_LABELS,
  formatDateOnly,
  formatDateTime,
  formatFee,
  formatPaymentAmount,
  formatTimeRange,
  getInitials,
} from "@/lib/format"
import type {
  Appointment,
  AppointmentScope,
  AppointmentStatus,
  AppointmentStatusFilter,
  OperatorAppointmentActionStatus,
  AppointmentMedicalContext,
} from "@/types/appointments"
import type { PaginationMeta } from "@/types/catalog"
import { cn } from "cn"
import {
  Activity,
  AlertCircle,
  CalendarCheck,
  CalendarClock,
  CheckCircle2,
  Clock3,
  CreditCard,
  Eye,
  FilePlus2,
  FileText,
  Inbox,
  MapPin,
  Play,
  RefreshCw,
  Search,
  UserX,
  Video,
  XCircle,
} from "lucide-react"
import { useCallback, useEffect, useState } from "react"
import { toast } from "sonner"

const PAGE_SIZE = 10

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

type TransitionTarget = Exclude<OperatorAppointmentActionStatus, "cancelled">

const TRANSITION_COPY: Record<
  TransitionTarget,
  {
    title: string
    description: (appointment: Appointment) => string
    confirmLabel: string
    icon: typeof CalendarCheck
    variant: "default" | "destructive"
  }
> = {
  confirmed: {
    title: "Confirm this appointment?",
    description: (appointment) =>
      `Confirm the ${formatDateOnly(appointment.date, { weekday: true })} appointment at ${formatTimeRange(appointment.startTime, appointment.endTime)} for ${appointment.patient?.name ?? "this patient"}.`,
    confirmLabel: "Confirm appointment",
    icon: CalendarCheck,
    variant: "default",
  },
  "in-progress": {
    title: "Start this consultation?",
    description: (appointment) =>
      `Check in ${appointment.patient?.name ?? "the patient"} and mark the ${formatDateOnly(appointment.date, { weekday: true })} appointment as in progress.`,
    confirmLabel: "Start consultation",
    icon: Activity,
    variant: "default",
  },
  completed: {
    title: "Complete this consultation?",
    description: (appointment) =>
      `Mark the appointment for ${appointment.patient?.name ?? "this patient"} as completed. Completed appointments cannot be cancelled or changed.`,
    confirmLabel: "Mark completed",
    icon: CheckCircle2,
    variant: "default",
  },
  "no-show": {
    title: "Mark this appointment as a no-show?",
    description: (appointment) =>
      `Record that ${appointment.patient?.name ?? "the patient"} did not attend the ${formatDateOnly(appointment.date, { weekday: true })} appointment. This cannot be undone.`,
    confirmLabel: "Mark no-show",
    icon: UserX,
    variant: "destructive",
  },
}

function QueueSkeleton() {
  return (
    <div className="space-y-3 rounded-3xl border border-border/70 bg-card p-5" role="status" aria-label="Loading appointments">
      <Skeleton className="h-5 w-52" />
      <div className="overflow-x-auto">
        <div className="min-w-[1020px] space-y-3">
          {[1, 2, 3, 4, 5].map((item) => (
            <div key={item} className="grid grid-cols-[1.3fr_1.3fr_1fr_0.8fr_1.4fr] items-center gap-3">
              <Skeleton className="h-10 w-36" />
              <Skeleton className="h-9 w-40" />
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-5 w-20 rounded-full" />
              <Skeleton className="ml-auto h-8 w-56 rounded-lg" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function PatientCell({ appointment }: { appointment: Appointment }) {
  const patient = appointment.patient
  if (!patient) {
    return <span className="text-xs text-muted-foreground">Patient unavailable</span>
  }
  return (
    <div className="flex items-center gap-2.5">
      <Avatar className="size-9">
        {patient.image ? <AvatarImage src={patient.image} alt={patient.name} /> : null}
        <AvatarFallback className="bg-gradient-to-br from-brand-teal to-primary-strong text-[11px] font-bold text-white dark:text-brand-deep">
          {getInitials(patient.name)}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-foreground">{patient.name}</p>
        <p className="truncate text-xs text-muted-foreground">{patient.email}</p>
      </div>
    </div>
  )
}

export function AppointmentQueue() {
  const [scope, setScope] = useState<AppointmentScope>("upcoming")
  const [status, setStatus] = useState<AppointmentStatusFilter>("all")
  const [date, setDate] = useState("")
  const [search, setSearch] = useState("")
  const [q, setQ] = useState("")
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
  const [detailTarget, setDetailTarget] = useState<Appointment | null>(null)
  const [medicalContext, setMedicalContext] =
    useState<AppointmentMedicalContext | null>(null)
  const [medicalContextLoading, setMedicalContextLoading] = useState(false)
  const [medicalContextError, setMedicalContextError] = useState<string | null>(null)

  const requestKey = `${scope}|${status}|${date}|${q}|${page}|${reloadKey}`
  const loading = loadedKey !== requestKey

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setQ(search.trim())
      setPage(1)
    }, 400)
    return () => window.clearTimeout(timer)
  }, [search])

  useEffect(() => {
    let active = true
    fetchOperatorAppointments({
      scope,
      status,
      date: date || undefined,
      q: q || undefined,
      page,
      pageSize: PAGE_SIZE,
    })
      .then((data) => {
        if (!active) return
        setAppointments(data.appointments)
        setDetailTarget((current) => {
          if (!current) return current
          return data.appointments.find((item) => item.id === current.id) ?? current
        })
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
            : "Unable to load appointments."
        )
        setLoadedKey(requestKey)
      })
    return () => {
      active = false
    }
  }, [scope, status, date, q, page, reloadKey, requestKey])

  const refresh = useCallback(() => setReloadKey((value) => value + 1), [])
  useRefreshOnFocus(refresh)

  const clearFilters = () => {
    setScope("upcoming")
    setStatus("all")
    setDate("")
    setSearch("")
    setQ("")
    setPage(1)
  }

  const openDetail = (appointment: Appointment) => {
    setDetailTarget(appointment)
    setMedicalContext(null)
    setMedicalContextError(null)
    setMedicalContextLoading(true)
    fetchOperatorAppointment(appointment.id)
      .then((fresh) => {
        setDetailTarget((current) => (current?.id === fresh.id ? fresh : current))
        setAppointments((current) =>
          current.map((item) => (item.id === fresh.id ? fresh : item))
        )
      })
      .catch(() => {
        // Keep the list snapshot if the fresh detail request fails.
      })
    fetchOperatorAppointmentMedicalContext(appointment.id)
      .then((context) => {
        setMedicalContext(context)
        setMedicalContextError(null)
      })
      .catch((err) => {
        setMedicalContextError(
          err instanceof ApiClientError
            ? err.message
            : "Unable to load patient medical context.",
        )
      })
      .finally(() => setMedicalContextLoading(false))
  }

  const [transitionTarget, setTransitionTarget] = useState<{
    appointment: Appointment
    target: TransitionTarget
  } | null>(null)
  const [transitionBusy, setTransitionBusy] = useState(false)
  const [cancelTarget, setCancelTarget] = useState<Appointment | null>(null)
  const [cancelReason, setCancelReason] = useState("")
  const [cancelError, setCancelError] = useState<string | null>(null)
  const [cancelBusy, setCancelBusy] = useState(false)
  const [prescriptionIssueTarget, setPrescriptionIssueTarget] =
    useState<Appointment | null>(null)
  const [prescriptionViewId, setPrescriptionViewId] = useState<string | null>(
    null
  )

  const handleTransitionConfirm = async () => {
    if (!transitionTarget) return
    const { appointment, target } = transitionTarget
    setTransitionBusy(true)
    try {
      await updateOperatorAppointmentStatus(appointment.id, target)
      const messages: Record<TransitionTarget, string> = {
        confirmed: "Appointment confirmed",
        "in-progress": "Consultation started",
        completed: "Consultation completed",
        "no-show": "Appointment marked as no-show",
      }
      toast.success(messages[target], {
        description: `${appointment.code} for ${appointment.patient?.name ?? "the patient"} was updated.`,
      })
      setTransitionTarget(null)
      refresh()
    } catch (err) {
      toast.error("Could not update appointment", {
        description:
          err instanceof ApiClientError ? err.message : "Please try again.",
      })
      setTransitionTarget(null)
      refresh()
    } finally {
      setTransitionBusy(false)
    }
  }

  const openCancelDialog = (appointment: Appointment) => {
    setCancelReason("")
    setCancelError(null)
    setCancelTarget(appointment)
  }

  const handleCancelSubmit = async () => {
    if (!cancelTarget) return
    setCancelBusy(true)
    setCancelError(null)
    try {
      await updateOperatorAppointmentStatus(
        cancelTarget.id,
        "cancelled",
        cancelReason.trim() || undefined
      )
      toast.success("Appointment cancelled", {
        description: `${cancelTarget.code} was cancelled and the slot was released for rebooking.`,
      })
      setCancelTarget(null)
      refresh()
    } catch (err) {
      const message =
        err instanceof ApiClientError ? err.message : "Unable to cancel appointment."
      setCancelError(message)
      toast.error("Could not cancel appointment", { description: message })
    } finally {
      setCancelBusy(false)
    }
  }

  const transitionCopy = transitionTarget
    ? TRANSITION_COPY[transitionTarget.target]
    : null

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Appointments"
        title="Appointment queue"
        description="Manage bookings for your practice. Confirm requests, check in patients, complete visits or record cancellations and no-shows."
        icon={CalendarClock}
        actions={
          <Button variant="outline" onClick={refresh} disabled={loading}>
            <RefreshCw className={cn(loading && "animate-spin")} />
            Refresh
          </Button>
        }
      />

      <Card className="rounded-3xl">
        <CardHeader className="gap-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.25fr_1fr_1fr_1.35fr_auto]">
            <div className="space-y-1.5">
              <Label>Schedule</Label>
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
              <Label htmlFor="queue-status-filter">Status</Label>
              <Select
                id="queue-status-filter"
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
            <div className="space-y-1.5">
              <Label htmlFor="queue-date-filter">Date</Label>
              <Input
                id="queue-date-filter"
                type="date"
                value={date}
                onChange={(event) => {
                  setDate(event.target.value)
                  setPage(1)
                }}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="queue-search">Search</Label>
              <div className="relative">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground/75"
                />
                <Input
                  id="queue-search"
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Appointment code or patient name"
                  className="pl-10.5"
                />
              </div>
            </div>
            <div className="flex items-end">
              <Button
                variant="outline"
                className="w-full"
                onClick={clearFilters}
                disabled={
                  scope === "upcoming" &&
                  status === "all" &&
                  !date &&
                  !search &&
                  !q
                }
              >
                Clear
              </Button>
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
        <QueueSkeleton />
      ) : error ? (
        <ErrorState
          title="Unable to load appointments"
          message={error}
          onRetry={() => {
            setError(null)
            refresh()
          }}
        />
      ) : appointments.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title="No appointments match these filters"
          description="When patients book one of your published slots, their appointment appears here for confirmation and visit management."
          action={
            <Button variant="outline" size="sm" onClick={clearFilters}>
              Clear filters
            </Button>
          }
        />
      ) : (
        <>
          <Card className="overflow-hidden rounded-3xl">
            <CardContent className="p-0">
              <Table className="min-w-[1020px]">
                <TableHeader>
                  <TableRow>
                    <TableHead>Appointment</TableHead>
                    <TableHead>Patient</TableHead>
                    <TableHead>Visit</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {appointments.map((appointment) => (
                    <TableRow key={appointment.id}>
                      <TableCell>
                        <div className="space-y-0.5">
                          <p className="font-mono text-xs font-bold tracking-wide text-primary-strong">
                            {appointment.code}
                          </p>
                          <p className="text-sm font-semibold text-foreground">
                            {formatDateOnly(appointment.date, { weekday: true })}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {formatTimeRange(appointment.startTime, appointment.endTime)}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <PatientCell appointment={appointment} />
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <Badge variant="outline" className="font-medium">
                            {appointment.mode === "online" ? <Video /> : <MapPin />}
                            {CONSULTATION_MODE_LABELS[appointment.mode]}
                          </Badge>
                          <p className="text-xs font-semibold text-foreground">
                            {formatFee(appointment.consultationFee)}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <AppointmentStatusBadge status={appointment.status} />
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap items-center justify-end gap-1.5">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openDetail(appointment)}
                          >
                            <Eye />
                            Details
                          </Button>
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
                              View Rx
                            </Button>
                          ) : appointment.status === "in-progress" ||
                            appointment.status === "completed" ? (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                setPrescriptionIssueTarget(appointment)
                              }
                            >
                              <FilePlus2 />
                              Prescribe
                            </Button>
                          ) : null}
                          {appointment.status === "pending" ? (
                            <Button
                              size="sm"
                              onClick={() =>
                                setTransitionTarget({
                                  appointment,
                                  target: "confirmed",
                                })
                              }
                            >
                              <CalendarCheck />
                              Confirm
                            </Button>
                          ) : null}
                          {appointment.status === "pending" ||
                          appointment.status === "confirmed" ? (
                            <>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                  setTransitionTarget({
                                    appointment,
                                    target: "in-progress",
                                  })
                                }
                              >
                                <Play />
                                Start
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                  setTransitionTarget({
                                    appointment,
                                    target: "no-show",
                                  })
                                }
                              >
                                <UserX />
                                No-show
                              </Button>
                              <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => openCancelDialog(appointment)}
                              >
                                <XCircle />
                                Cancel
                              </Button>
                            </>
                          ) : null}
                          {appointment.status === "in-progress" ? (
                            <Button
                              size="sm"
                              onClick={() =>
                                setTransitionTarget({
                                  appointment,
                                  target: "completed",
                                })
                              }
                            >
                              <CheckCircle2 />
                              Complete
                            </Button>
                          ) : null}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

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

      {/* Appointment detail dialog */}
      <Dialog
        open={Boolean(detailTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setDetailTarget(null)
            setMedicalContext(null)
            setMedicalContextError(null)
          }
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
                <DialogTitle className="text-xl">Appointment details</DialogTitle>
                <DialogDescription>
                  {formatDateOnly(detailTarget.date, { weekday: true })} ·{" "}
                  {formatTimeRange(detailTarget.startTime, detailTarget.endTime)}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-5">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-border/60 bg-muted/25 px-3.5 py-3">
                    <p className="text-[10px] font-bold tracking-wide text-muted-foreground uppercase">
                      Patient
                    </p>
                    {detailTarget.patient ? (
                      <>
                        <p className="mt-1 text-sm font-semibold text-foreground">
                          {detailTarget.patient.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {detailTarget.patient.email}
                        </p>
                        {detailTarget.patient.phone ? (
                          <p className="mt-1 text-xs text-muted-foreground">
                            Phone: {detailTarget.patient.phone}
                          </p>
                        ) : null}
                        {detailTarget.patient.bio ? (
                          <p className="mt-2 text-xs leading-relaxed whitespace-pre-line text-muted-foreground">
                            {detailTarget.patient.bio}
                          </p>
                        ) : null}
                      </>
                    ) : (
                      <p className="mt-1 text-sm text-muted-foreground">Unavailable</p>
                    )}
                  </div>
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

                <div className="space-y-3 rounded-xl border border-border/60 bg-card px-4 py-3">
                  <h4 className="text-xs font-bold tracking-wide text-muted-foreground uppercase">
                    Patient medical context
                  </h4>
                  {medicalContextLoading ? (
                    <p className="text-xs text-muted-foreground">Loading patient history...</p>
                  ) : medicalContextError ? (
                    <p role="alert" className="text-xs text-destructive">
                      {medicalContextError}
                    </p>
                  ) : medicalContext ? (
                    <div className="space-y-3">
                      <div className="rounded-xl border border-primary/15 bg-primary-soft/30 px-3.5 py-3">
                        <p className="text-[11px] font-bold tracking-wide text-primary-strong uppercase">
                          Current appointment symptoms
                        </p>
                        <p className="mt-1 text-sm whitespace-pre-line text-foreground">
                          {medicalContext.currentSymptoms ??
                            "No symptoms or reason for visit were provided."}
                        </p>
                      </div>

                      <div className="rounded-xl border border-border/60 bg-muted/20 px-3.5 py-3">
                        <p className="text-[11px] font-bold tracking-wide text-muted-foreground uppercase">
                          Medical history
                        </p>
                        <p className="mt-1 text-sm whitespace-pre-line text-foreground">
                          {medicalContext.medicalHistory ??
                            "The patient has not provided a medical history."}
                        </p>
                      </div>

                      <div>
                        <p className="text-[11px] font-bold tracking-wide text-muted-foreground uppercase">
                          Previous symptom logs
                        </p>
                        {medicalContext.symptomLogs.length > 0 ? (
                          <div className="mt-2 space-y-2">
                            {medicalContext.symptomLogs.map((log) => (
                              <div
                                key={log.appointmentId}
                                className="rounded-xl border border-border/60 px-3.5 py-3"
                              >
                                <p className="text-xs font-semibold text-foreground">
                                  {formatDateOnly(log.date, { weekday: true })} ·{" "}
                                  {log.appointmentCode}
                                </p>
                                <p className="mt-1 text-xs whitespace-pre-line text-muted-foreground">
                                  {log.symptoms}
                                </p>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="mt-1 text-xs text-muted-foreground">
                            No previous symptom logs exist for this provider relationship.
                          </p>
                        )}
                      </div>

                      <div>
                        <p className="text-[11px] font-bold tracking-wide text-muted-foreground uppercase">
                          Previous consultation notes and prescriptions
                        </p>
                        {medicalContext.prescriptionHistory.length > 0 ? (
                          <div className="mt-2 space-y-2">
                            {medicalContext.prescriptionHistory.map((item) => (
                              <div
                                key={item.id}
                                className="rounded-xl border border-border/60 px-3.5 py-3"
                              >
                                <p className="text-xs font-semibold text-foreground">
                                  {item.appointmentCode} · {formatDateTime(item.issuedAt)}
                                </p>
                                {item.diagnosis ? (
                                  <p className="mt-1 text-xs text-muted-foreground">
                                    Diagnosis: {item.diagnosis}
                                  </p>
                                ) : null}
                                {item.consultationNotes ? (
                                  <p className="mt-1 text-xs whitespace-pre-line text-muted-foreground">
                                    Notes: {item.consultationNotes}
                                  </p>
                                ) : null}
                                {item.advice ? (
                                  <p className="mt-1 text-xs whitespace-pre-line text-muted-foreground">
                                    Advice: {item.advice}
                                  </p>
                                ) : null}
                                {item.medicines.length > 0 ? (
                                  <p className="mt-1 text-xs text-muted-foreground">
                                    Medicines:{" "}
                                    {item.medicines
                                      .map((medicine) => medicine.name)
                                      .join(", ")}
                                  </p>
                                ) : null}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="mt-1 text-xs text-muted-foreground">
                            No previous consultation notes or prescriptions are available.
                          </p>
                        )}
                      </div>
                    </div>
                  ) : null}
                </div>

                <div
                  className={cn(
                    "rounded-xl border px-4 py-3",
                    detailTarget.paymentStatus === "paid"
                      ? "border-emerald-500/25 bg-emerald-500/6"
                      : detailTarget.paymentStatus === "expired" ||
                          detailTarget.paymentStatus === "failed"
                        ? "border-destructive/25 bg-destructive/6"
                        : "border-amber-500/30 bg-amber-500/6"
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="flex items-center gap-2 text-xs font-bold tracking-wide text-muted-foreground uppercase">
                      <CreditCard className="size-3.5 text-primary" />
                      Payment
                    </p>
                    <PaymentStatusBadge status={detailTarget.paymentStatus} />
                  </div>
                  <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                    <span className="text-sm font-bold text-foreground">
                      {formatPaymentAmount(
                        detailTarget.consultationFee,
                        detailTarget.paymentCurrency
                      )}
                    </span>
                    <span className="text-xs font-semibold text-muted-foreground">
                      {detailTarget.paymentCurrency.toUpperCase()}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {detailTarget.paymentStatus === "paid"
                      ? `Payment confirmed${detailTarget.paidAt ? ` on ${formatDateTime(detailTarget.paidAt)}` : ""}.`
                      : detailTarget.paymentStatus === "expired"
                        ? "The payment window expired before payment was completed."
                        : detailTarget.paymentStatus === "failed"
                          ? "The last payment attempt was not successful."
                          : detailTarget.paymentDeadline
                            ? `Payment has not been confirmed. Deadline: ${formatDateTime(detailTarget.paymentDeadline)}.`
                            : "No payment has been completed for this appointment."}
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    For information only — appointment actions do not depend on
                    payment status.
                  </p>
                </div>

                {detailTarget.status === "cancelled" ? (
                  <div className="rounded-xl border border-destructive/25 bg-destructive/6 px-4 py-3 text-sm">
                    <p className="text-xs font-bold tracking-wide text-destructive uppercase">
                      Cancelled {detailTarget.cancelledBy === "patient" ? "by patient" : "by provider"}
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
                    View prescription
                  </Button>
                ) : detailTarget.status === "in-progress" ||
                  detailTarget.status === "completed" ? (
                  <Button
                    onClick={() => {
                      setPrescriptionIssueTarget(detailTarget)
                      setDetailTarget(null)
                    }}
                  >
                    <FilePlus2 />
                    Issue prescription
                  </Button>
                ) : null}
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      {/* Cancel appointment dialog */}
      <Dialog
        open={Boolean(cancelTarget)}
        onOpenChange={(open) => {
          if (!open && !cancelBusy) setCancelTarget(null)
        }}
      >
        <DialogContent className="sm:max-w-md">
          {cancelTarget ? (
            <>
              <DialogHeader>
                <span className="mb-1 inline-flex size-11 items-center justify-center rounded-2xl bg-destructive/12 text-destructive">
                  <XCircle className="size-5" />
                </span>
                <DialogTitle>Cancel this appointment?</DialogTitle>
                <DialogDescription>
                  Cancel the {formatDateOnly(cancelTarget.date, { weekday: true })} appointment
                  at {formatTimeRange(cancelTarget.startTime, cancelTarget.endTime)} for{" "}
                  {cancelTarget.patient?.name ?? "this patient"}. The slot will be released
                  for other patients if it is still in the future.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-1.5">
                <Label htmlFor="cancel-reason">Reason (optional)</Label>
                <Textarea
                  id="cancel-reason"
                  value={cancelReason}
                  onChange={(event) => {
                    setCancelReason(event.target.value)
                    if (cancelError) setCancelError(null)
                  }}
                  placeholder="Let the patient know why this appointment was cancelled."
                  maxLength={500}
                  disabled={cancelBusy}
                />
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Maximum 500 characters.</span>
                  <span>{cancelReason.length}/500</span>
                </div>
              </div>

              {cancelError ? (
                <Alert variant="destructive">
                  <AlertCircle />
                  <AlertDescription>{cancelError}</AlertDescription>
                </Alert>
              ) : null}

              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setCancelTarget(null)}
                  disabled={cancelBusy}
                >
                  Keep appointment
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => void handleCancelSubmit()}
                  disabled={cancelBusy}
                >
                  {cancelBusy ? (
                    <Spinner className="size-4 [&>span:first-child]:border-current/25 [&>span:last-child]:border-t-current" />
                  ) : (
                    <XCircle />
                  )}
                  {cancelBusy ? "Cancelling..." : "Cancel appointment"}
                </Button>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(transitionTarget)}
        onOpenChange={(open) => {
          if (!open && !transitionBusy) setTransitionTarget(null)
        }}
        title={transitionCopy?.title ?? ""}
        description={
          transitionTarget && transitionCopy
            ? transitionCopy.description(transitionTarget.appointment)
            : ""
        }
        confirmLabel={transitionCopy?.confirmLabel}
        variant={transitionCopy?.variant ?? "default"}
        icon={transitionCopy?.icon}
        loading={transitionBusy}
        onConfirm={() => void handleTransitionConfirm()}
      />

      {prescriptionIssueTarget ? (
        <PrescriptionIssueDialog
          appointment={prescriptionIssueTarget}
          onClose={() => setPrescriptionIssueTarget(null)}
          onIssued={refresh}
        />
      ) : null}

      <PrescriptionDetailDialog
        open={Boolean(prescriptionViewId)}
        onOpenChange={(open) => {
          if (!open) setPrescriptionViewId(null)
        }}
        prescriptionId={prescriptionViewId}
      />
    </div>
  )
}
