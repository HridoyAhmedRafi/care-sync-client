"use client"

import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { Spinner } from "@/components/shared/loading-state"
import { Pagination } from "@/components/shared/pagination"
import { AppointmentStatusBadge } from "@/components/shared/status-badge"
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
import { ApiClientError } from "@/lib/api"
import { fetchAdminAppointment, fetchAdminAppointments } from "@/lib/appointments"
import {
  APPOINTMENT_STATUS_LABELS,
  CONSULTATION_MODE_LABELS,
  formatDateOnly,
  formatDateTime,
  formatFee,
  formatTimeRange,
} from "@/lib/format"
import type {
  Appointment,
  AppointmentStatus,
  AppointmentStatusFilter,
} from "@/types/appointments"
import type { PaginationMeta } from "@/types/catalog"
import { cn } from "cn"
import {
  Activity,
  CalendarCheck,
  CalendarClock,
  CheckCircle2,
  Clock3,
  Eye,
  Inbox,
  RefreshCw,
  Search,
  UserX,
  XCircle,
} from "lucide-react"
import { useEffect, useState } from "react"

const PAGE_SIZE = 10

const STATUS_FILTERS: Array<{ value: AppointmentStatusFilter; label: string }> = [
  { value: "all", label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "in-progress", label: "In progress" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
  { value: "no-show", label: "No-show" },
]

function AdminAppointmentsSkeleton() {
  return (
    <div className="space-y-3 rounded-3xl border border-border/70 bg-card p-5" role="status" aria-label="Loading platform appointments">
      <Skeleton className="h-5 w-52" />
      <div className="overflow-x-auto">
        <div className="min-w-[980px] space-y-3">
          {[1, 2, 3, 4, 5].map((item) => (
            <div key={item} className="grid grid-cols-[1fr_1.3fr_1.2fr_1fr_0.8fr_0.5fr] items-center gap-3">
              <Skeleton className="h-10 w-32" />
              <Skeleton className="h-9 w-40" />
              <Skeleton className="h-9 w-36" />
              <Skeleton className="h-9 w-28" />
              <Skeleton className="h-5 w-20 rounded-full" />
              <Skeleton className="ml-auto h-8 w-20 rounded-lg" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function AdminAppointments() {
  const [status, setStatus] = useState<AppointmentStatusFilter>("all")
  const [date, setDate] = useState("")
  const [search, setSearch] = useState("")
  const [provider, setProvider] = useState("")
  const [patient, setPatient] = useState("")
  const [debounced, setDebounced] = useState({ q: "", provider: "", patient: "" })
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

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const next = {
        q: search.trim(),
        provider: provider.trim(),
        patient: patient.trim(),
      }
      setDebounced((current) =>
        current.q === next.q &&
        current.provider === next.provider &&
        current.patient === next.patient
          ? current
          : next
      )
      setPage(1)
    }, 400)
    return () => window.clearTimeout(timer)
  }, [search, provider, patient])

  const requestKey = `${status}|${date}|${debounced.q}|${debounced.provider}|${debounced.patient}|${page}|${reloadKey}`
  const loading = loadedKey !== requestKey

  useEffect(() => {
    let active = true
    fetchAdminAppointments({
      status,
      date: date || undefined,
      q: debounced.q || undefined,
      provider: debounced.provider || undefined,
      patient: debounced.patient || undefined,
      page,
      pageSize: PAGE_SIZE,
    })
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
            : "Unable to load platform appointments."
        )
        setLoadedKey(requestKey)
      })
    return () => {
      active = false
    }
  }, [status, date, debounced, page, reloadKey, requestKey])

  const refresh = () => setReloadKey((value) => value + 1)

  const hasActiveFilters =
    status !== "all" ||
    Boolean(date) ||
    Boolean(search) ||
    Boolean(provider) ||
    Boolean(patient) ||
    Boolean(debounced.q) ||
    Boolean(debounced.provider) ||
    Boolean(debounced.patient)

  const clearFilters = () => {
    setStatus("all")
    setDate("")
    setSearch("")
    setProvider("")
    setPatient("")
    setDebounced({ q: "", provider: "", patient: "" })
    setPage(1)
  }

  const [detailId, setDetailId] = useState<string | null>(null)
  const [detail, setDetail] = useState<Appointment | null>(null)
  const [detailLoadedKey, setDetailLoadedKey] = useState<string | null>(null)
  const [detailError, setDetailError] = useState<string | null>(null)

  const detailLoading = Boolean(detailId) && detailLoadedKey !== detailId

  useEffect(() => {
    if (!detailId) return
    let active = true
    fetchAdminAppointment(detailId)
      .then((data) => {
        if (!active) return
        setDetail(data)
        setDetailError(null)
        setDetailLoadedKey(detailId)
      })
      .catch((err) => {
        if (!active) return
        setDetail(null)
        setDetailError(
          err instanceof ApiClientError ? err.message : "Unable to load appointment."
        )
        setDetailLoadedKey(detailId)
      })
    return () => {
      active = false
    }
  }, [detailId])

  const openDetail = (id: string) => {
    setDetail(null)
    setDetailError(null)
    setDetailId(id)
  }

  return (
    <div className="space-y-5">
      <Card className="rounded-3xl">
        <CardHeader className="gap-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1">
              <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight text-foreground">
                <CalendarClock className="size-4.5 text-primary" />
                Platform appointments
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Oversee bookings across providers. Filter by status, date, provider or
                patient, then inspect an appointment and its status history.
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={refresh} disabled={loading}>
              <RefreshCw className={cn(loading && "animate-spin")} />
              Refresh
            </Button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.1fr_1fr_1fr_1fr_1fr_auto]">
            <div className="space-y-1.5">
              <Label htmlFor="admin-appt-search">Appointment code</Label>
              <div className="relative">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground/75"
                />
                <Input
                  id="admin-appt-search"
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="e.g. CS-20261217-A1B2C3D4"
                  className="pl-10.5"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="admin-appt-provider">Provider</Label>
              <Input
                id="admin-appt-provider"
                type="search"
                value={provider}
                onChange={(event) => setProvider(event.target.value)}
                placeholder="Provider name"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="admin-appt-patient">Patient</Label>
              <Input
                id="admin-appt-patient"
                type="search"
                value={patient}
                onChange={(event) => setPatient(event.target.value)}
                placeholder="Name or email"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="admin-appt-status">Status</Label>
              <Select
                id="admin-appt-status"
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
              <Label htmlFor="admin-appt-date">Date</Label>
              <Input
                id="admin-appt-date"
                type="date"
                value={date}
                onChange={(event) => {
                  setDate(event.target.value)
                  setPage(1)
                }}
              />
            </div>
            <div className="flex items-end">
              <Button
                variant="outline"
                className="w-full"
                onClick={clearFilters}
                disabled={!hasActiveFilters}
              >
                Clear
              </Button>
            </div>
          </div>

          <p className="text-xs text-muted-foreground">
            {loading
              ? "Loading platform appointments..."
              : `${pagination.total} appointment${pagination.total === 1 ? "" : "s"} match the current filters.`}
          </p>
        </CardHeader>
      </Card>

      {loading ? (
        <AdminAppointmentsSkeleton />
      ) : error ? (
        <ErrorState
          title="Unable to load platform appointments"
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
          description="Adjust the status, date, provider, patient or code filters to inspect other bookings."
          action={
            hasActiveFilters ? (
              <Button variant="outline" size="sm" onClick={clearFilters}>
                Clear filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          <Card className="overflow-hidden rounded-3xl">
            <CardContent className="p-0">
              <Table className="min-w-[980px]">
                <TableHeader>
                  <TableRow>
                    <TableHead>Appointment</TableHead>
                    <TableHead>Patient</TableHead>
                    <TableHead>Provider</TableHead>
                    <TableHead>Schedule</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Details</TableHead>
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
                          <p className="text-xs text-muted-foreground">
                            {CONSULTATION_MODE_LABELS[appointment.mode]} ·{" "}
                            {formatFee(appointment.consultationFee)}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        {appointment.patient ? (
                          <div className="space-y-0.5">
                            <p className="text-sm font-semibold text-foreground">
                              {appointment.patient.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {appointment.patient.email}
                            </p>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">Unavailable</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="space-y-0.5">
                          <p className="text-sm font-semibold text-foreground">
                            {appointment.provider.name}
                          </p>
                          <Badge variant="secondary" className="font-medium">
                            {appointment.provider.providerType === "doctor"
                              ? "Doctor"
                              : "Clinic"}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-0.5">
                          <p className="text-sm font-semibold text-foreground">
                            {formatDateOnly(appointment.date, { weekday: true })}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {formatTimeRange(appointment.startTime, appointment.endTime)}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <AppointmentStatusBadge status={appointment.status} />
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openDetail(appointment.id)}
                        >
                          <Eye />
                          View
                        </Button>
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

      <Dialog
        open={Boolean(detailId)}
        onOpenChange={(open) => {
          if (!open) {
            setDetailId(null)
            setDetail(null)
            setDetailError(null)
          }
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          {detailLoading ? (
            <div className="flex flex-col items-center gap-3 py-10 text-center">
              <Spinner className="size-6" />
              <p className="text-sm text-muted-foreground">Loading appointment details...</p>
            </div>
          ) : detailError ? (
            <div className="space-y-4">
              <DialogHeader>
                <DialogTitle>Unable to load appointment</DialogTitle>
                <DialogDescription>{detailError}</DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button variant="outline" onClick={() => setDetailId(null)}>
                  Close
                </Button>
              </DialogFooter>
            </div>
          ) : detail ? (
            <>
              <DialogHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <AppointmentStatusBadge status={detail.status} />
                  <Badge variant="outline" className="font-mono font-semibold">
                    {detail.code}
                  </Badge>
                </div>
                <DialogTitle className="text-xl">Appointment oversight</DialogTitle>
                <DialogDescription>
                  {formatDateOnly(detail.date, { weekday: true })} ·{" "}
                  {formatTimeRange(detail.startTime, detail.endTime)}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-5">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-border/60 bg-muted/25 px-3.5 py-3">
                    <p className="text-[10px] font-bold tracking-wide text-muted-foreground uppercase">
                      Patient
                    </p>
                    {detail.patient ? (
                      <>
                        <p className="mt-1 text-sm font-semibold text-foreground">
                          {detail.patient.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {detail.patient.email}
                        </p>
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
                      {detail.provider.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {detail.provider.providerType === "doctor" ? "Doctor" : "Clinic"}
                      {detail.clinic ? ` · ${detail.clinic.name}` : ""}
                    </p>
                  </div>
                  <div className="rounded-xl border border-border/60 bg-muted/25 px-3.5 py-3">
                    <p className="text-[10px] font-bold tracking-wide text-muted-foreground uppercase">
                      Department
                    </p>
                    <p className="mt-1 text-sm font-semibold text-foreground">
                      {detail.department?.name ?? "General consultation"}
                    </p>
                  </div>
                  <div className="rounded-xl border border-border/60 bg-muted/25 px-3.5 py-3">
                    <p className="text-[10px] font-bold tracking-wide text-muted-foreground uppercase">
                      Mode &amp; fee
                    </p>
                    <p className="mt-1 flex flex-wrap items-center gap-2 text-sm font-semibold text-foreground">
                      {CONSULTATION_MODE_LABELS[detail.mode]}
                      <span className="text-primary-strong">
                        {formatFee(detail.consultationFee)}
                      </span>
                    </p>
                  </div>
                </div>

                {detail.status === "cancelled" ? (
                  <div className="rounded-xl border border-destructive/25 bg-destructive/6 px-4 py-3 text-sm">
                    <p className="text-xs font-bold tracking-wide text-destructive uppercase">
                      Cancelled {detail.cancelledBy === "patient" ? "by patient" : "by provider"}
                    </p>
                    <p className="mt-1 text-foreground">
                      {detail.cancellationReason ?? "No reason was provided."}
                    </p>
                    {detail.cancelledAt ? (
                      <p className="mt-1 text-xs text-muted-foreground">
                        {formatDateTime(detail.cancelledAt)}
                      </p>
                    ) : null}
                  </div>
                ) : null}

                <div>
                  <h4 className="text-xs font-bold tracking-wide text-muted-foreground uppercase">
                    Status history
                  </h4>
                  <ol className="mt-2 space-y-2.5">
                    {[...detail.statusHistory].reverse().map((event, index) => (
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
                <Button variant="outline" onClick={() => setDetailId(null)}>
                  Close
                </Button>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  )
}
