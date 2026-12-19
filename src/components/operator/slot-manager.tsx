"use client"

import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { Spinner } from "@/components/shared/loading-state"
import { PageHeader } from "@/components/shared/page-header"
import { Pagination } from "@/components/shared/pagination"
import { SlotStatusBadge, VerificationStatusBadge } from "@/components/shared/status-badge"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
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
import {
  createOperatorSlot,
  createOperatorSlotsBulk,
  deleteOperatorSlot,
  fetchOperatorSlots,
  setOperatorSlotBlocked,
  updateOperatorSlot,
} from "@/lib/appointments"
import { fetchOwnProviderProfile } from "@/lib/catalog"
import {
  CONSULTATION_MODE_LABELS,
  addDaysToDateString,
  formatDateOnly,
  formatFee,
  formatTimeRange,
  parseDateOnly,
  todayDateString,
} from "@/lib/format"
import type {
  OperatorSlot,
  SlotInput,
  SlotScope,
  SlotStatus,
} from "@/types/appointments"
import type {
  ConsultationMode,
  PaginationMeta,
  ProviderProfile,
} from "@/types/catalog"
import { cn } from "cn"
import {
  AlertCircle,
  Ban,
  Building2,
  CalendarDays,
  CalendarPlus,
  Clock3,
  Inbox,
  Layers,
  Lock,
  MapPin,
  Pencil,
  Plus,
  RefreshCw,
  Stethoscope,
  Trash2,
  Unlock,
  Video,
} from "lucide-react"
import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import { toast } from "sonner"

const PAGE_SIZE = 12
const MAX_BULK_SLOTS = 200
const MAX_BULK_RANGE_DAYS = 90
const DEFAULT_MODES: ConsultationMode[] = ["in-person", "online"]
const DURATION_OPTIONS = ["15", "20", "30", "45", "60"] as const
const WEEKDAY_OPTIONS = [
  { value: 0, label: "Sun" },
  { value: 1, label: "Mon" },
  { value: 2, label: "Tue" },
  { value: 3, label: "Wed" },
  { value: 4, label: "Thu" },
  { value: 5, label: "Fri" },
  { value: 6, label: "Sat" },
]

const SCOPE_TABS: Array<{ value: SlotScope; label: string }> = [
  { value: "upcoming", label: "Upcoming" },
  { value: "previous", label: "Previous" },
  { value: "all", label: "All" },
]

const STATUS_FILTERS: Array<{ value: SlotStatus | "all"; label: string }> = [
  { value: "all", label: "All statuses" },
  { value: "available", label: "Available" },
  { value: "booked", label: "Booked" },
  { value: "blocked", label: "Blocked" },
]

interface SlotFormState {
  date: string
  startTime: string
  endTime: string
  consultationFee: string
  mode: ConsultationMode
}

type SlotFormErrors = Partial<Record<keyof SlotFormState, string>>

interface BulkFormState {
  fromDate: string
  toDate: string
  weekdays: number[]
  startTime: string
  endTime: string
  duration: string
  consultationFee: string
  mode: ConsultationMode
}

function defaultSlotForm(profile: ProviderProfile, modes: ConsultationMode[]): SlotFormState {
  return {
    date: addDaysToDateString(todayDateString(), 1),
    startTime: "09:00",
    endTime: "09:30",
    consultationFee: String(profile.consultationFee),
    mode: modes[0] ?? "in-person",
  }
}

function defaultBulkForm(profile: ProviderProfile, modes: ConsultationMode[]): BulkFormState {
  const today = todayDateString()
  return {
    fromDate: addDaysToDateString(today, 1),
    toDate: addDaysToDateString(today, 7),
    weekdays: [1, 2, 3, 4, 5],
    startTime: "09:00",
    endTime: "12:00",
    duration: "30",
    consultationFee: String(profile.consultationFee),
    mode: modes[0] ?? "in-person",
  }
}

function timeToMinutes(value: string): number | null {
  const match = /^(\d{2}):(\d{2})$/.exec(value)
  if (!match) return null
  const hours = Number(match[1])
  const minutes = Number(match[2])
  if (hours > 23 || minutes > 59) return null
  return hours * 60 + minutes
}

function minutesToTime(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`
}

function buildLocalDateTime(date: string, time: string): Date | null {
  const parsed = parseDateOnly(date)
  if (!parsed) return null
  const minutes = timeToMinutes(time)
  if (minutes === null) return null
  parsed.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0)
  return parsed
}

function parseFee(value: string): number | null {
  if (value.trim().length === 0) return null
  const fee = Number(value)
  if (!Number.isFinite(fee) || fee < 0 || fee > 1_000_000) return null
  return fee
}

function validateSlotForm(
  form: SlotFormState,
  modes: ConsultationMode[]
): { errors: SlotFormErrors; input: SlotInput | null } {
  const errors: SlotFormErrors = {}
  const parsedDate = parseDateOnly(form.date)
  if (!parsedDate) {
    errors.date = "Choose a valid calendar date."
  }
  const startMinutes = timeToMinutes(form.startTime)
  const endMinutes = timeToMinutes(form.endTime)
  if (startMinutes === null) {
    errors.startTime = "Choose a valid start time."
  }
  if (endMinutes === null) {
    errors.endTime = "Choose a valid end time."
  }
  if (startMinutes !== null && endMinutes !== null && endMinutes <= startMinutes) {
    errors.endTime = "End time must be after the start time."
  }
  const startAt = buildLocalDateTime(form.date, form.startTime)
  if (startAt && startAt.getTime() <= Date.now()) {
    errors.startTime = "Slots must be scheduled in the future."
  }
  const fee = parseFee(form.consultationFee)
  if (fee === null) {
    errors.consultationFee = "Enter a valid fee between 0 and 1,000,000."
  }
  if (!modes.includes(form.mode)) {
    errors.mode = "Choose a consultation mode offered on your profile."
  }
  if (Object.keys(errors).length > 0 || fee === null) {
    return { errors, input: null }
  }
  return {
    errors,
    input: {
      date: form.date,
      startTime: form.startTime,
      endTime: form.endTime,
      consultationFee: fee,
      mode: form.mode,
    },
  }
}

function generateBulkSlots(
  form: BulkFormState,
  modes: ConsultationMode[]
): { slots: SlotInput[]; error: string | null } {
  const fromDate = parseDateOnly(form.fromDate)
  const toDate = parseDateOnly(form.toDate)
  if (!fromDate || !toDate) {
    return { slots: [], error: "Choose valid start and end dates." }
  }
  if (toDate.getTime() < fromDate.getTime()) {
    return { slots: [], error: "The end date must be on or after the start date." }
  }
  const rangeDays = Math.round(
    (Date.UTC(toDate.getFullYear(), toDate.getMonth(), toDate.getDate()) -
      Date.UTC(fromDate.getFullYear(), fromDate.getMonth(), fromDate.getDate())) /
      86_400_000
  )
  if (rangeDays > MAX_BULK_RANGE_DAYS) {
    return {
      slots: [],
      error: `Date range is too large. Choose at most ${MAX_BULK_RANGE_DAYS + 1} days per batch.`,
    }
  }
  if (form.weekdays.length === 0) {
    return { slots: [], error: "Select at least one weekday." }
  }
  const startMinutes = timeToMinutes(form.startTime)
  const endMinutes = timeToMinutes(form.endTime)
  if (startMinutes === null || endMinutes === null) {
    return { slots: [], error: "Enter valid start and end times." }
  }
  if (endMinutes <= startMinutes) {
    return { slots: [], error: "End time must be after the start time." }
  }
  const duration = Number(form.duration)
  if (!Number.isInteger(duration) || duration < 5 || duration > 240) {
    return { slots: [], error: "Choose a valid slot duration." }
  }
  const fee = parseFee(form.consultationFee)
  if (fee === null) {
    return { slots: [], error: "Enter a valid consultation fee between 0 and 1,000,000." }
  }
  if (!modes.includes(form.mode)) {
    return { slots: [], error: "Choose a consultation mode offered on your profile." }
  }

  const now = Date.now()
  const slots: SlotInput[] = []
  const weekdaySet = new Set(form.weekdays)
  for (let offset = 0; offset <= rangeDays; offset += 1) {
    const day = new Date(
      fromDate.getFullYear(),
      fromDate.getMonth(),
      fromDate.getDate() + offset
    )
    if (!weekdaySet.has(day.getDay())) continue
    const date = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`
    for (
      let start = startMinutes;
      start + duration <= endMinutes;
      start += duration
    ) {
      const startAt = buildLocalDateTime(date, minutesToTime(start))
      if (startAt && startAt.getTime() <= now) {
        return {
          slots: [],
          error:
            "Part of this schedule is already in the past. Choose a later start date or time.",
        }
      }
      slots.push({
        date,
        startTime: minutesToTime(start),
        endTime: minutesToTime(start + duration),
        consultationFee: fee,
        mode: form.mode,
      })
      if (slots.length > MAX_BULK_SLOTS) {
        return {
          slots: [],
          error: `This schedule creates more than ${MAX_BULK_SLOTS} slots. Narrow the date range or time window.`,
        }
      }
    }
  }
  if (slots.length === 0) {
    return {
      slots: [],
      error: "No slots match this schedule. Check the weekdays, date range and time range.",
    }
  }
  return { slots, error: null }
}

function SlotsTableSkeleton() {
  return (
    <div className="space-y-3 rounded-3xl border border-border/70 bg-card p-5" role="status" aria-label="Loading slots">
      <Skeleton className="h-5 w-48" />
      <div className="overflow-x-auto">
        <div className="min-w-[820px] space-y-3">
          {[1, 2, 3, 4, 5].map((item) => (
            <div key={item} className="grid grid-cols-[1.2fr_1fr_1fr_0.7fr_0.8fr_1fr] items-center gap-3">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-14" />
              <Skeleton className="h-5 w-20 rounded-full" />
              <Skeleton className="ml-auto h-8 w-32 rounded-lg" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null
  return (
    <p
      id={`${id}-error`}
      role="alert"
      className="flex items-start gap-1.5 text-xs font-medium text-destructive"
    >
      <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
      {message}
    </p>
  )
}

function ModeBadge({ mode }: { mode: ConsultationMode }) {
  return (
    <Badge variant="outline" className="font-medium">
      {mode === "online" ? <Video /> : <MapPin />}
      {CONSULTATION_MODE_LABELS[mode]}
    </Badge>
  )
}

export function SlotManager() {
  const [profile, setProfile] = useState<ProviderProfile | null>(null)
  const [profileLoadedKey, setProfileLoadedKey] = useState<string | null>(null)
  const [profileError, setProfileError] = useState<string | null>(null)
  const [profileReloadKey, setProfileReloadKey] = useState(0)

  const profileKey = String(profileReloadKey)
  const profileLoading = profileLoadedKey !== profileKey

  useEffect(() => {
    let active = true
    fetchOwnProviderProfile()
      .then((data) => {
        if (!active) return
        setProfile(data)
        setProfileError(null)
        setProfileLoadedKey(profileKey)
      })
      .catch((err) => {
        if (!active) return
        setProfile(null)
        setProfileError(
          err instanceof ApiClientError
            ? err.message
            : "Unable to load your provider profile."
        )
        setProfileLoadedKey(profileKey)
      })
    return () => {
      active = false
    }
  }, [profileKey])

  const eligible = Boolean(
    profile && profile.verificationStatus === "approved" && profile.isActive
  )
  const modes = profile?.consultationModes ?? DEFAULT_MODES

  const [scope, setScope] = useState<SlotScope>("upcoming")
  const [status, setStatus] = useState<SlotStatus | "all">("all")
  const [date, setDate] = useState("")
  const [page, setPage] = useState(1)
  const [slots, setSlots] = useState<OperatorSlot[]>([])
  const [pagination, setPagination] = useState<PaginationMeta>({
    total: 0,
    page: 1,
    pageSize: PAGE_SIZE,
    totalPages: 0,
  })
  const [loadedKey, setLoadedKey] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  const requestKey = `${scope}|${status}|${date}|${page}|${reloadKey}`
  const loading = eligible && loadedKey !== requestKey

  useEffect(() => {
    if (!eligible) return
    let active = true
    fetchOperatorSlots({
      scope,
      status,
      date: date || undefined,
      page,
      pageSize: PAGE_SIZE,
    })
      .then((data) => {
        if (!active) return
        setSlots(data.slots)
        setPagination(data.pagination)
        setError(null)
        setLoadedKey(requestKey)
      })
      .catch((err) => {
        if (!active) return
        setSlots([])
        setError(
          err instanceof ApiClientError ? err.message : "Unable to load slots."
        )
        setLoadedKey(requestKey)
      })
    return () => {
      active = false
    }
  }, [eligible, scope, status, date, page, reloadKey, requestKey])

  const refresh = () => setReloadKey((value) => value + 1)

  const handleRetryProfile = () => {
    setProfileError(null)
    setProfileReloadKey((value) => value + 1)
  }

  const clearFilters = () => {
    setScope("upcoming")
    setStatus("all")
    setDate("")
    setPage(1)
  }

  // ---- Create / edit slot dialog ----
  const [formOpen, setFormOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<OperatorSlot | null>(null)
  const [form, setForm] = useState<SlotFormState | null>(null)
  const [formErrors, setFormErrors] = useState<SlotFormErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [formBusy, setFormBusy] = useState(false)

  const openCreateDialog = () => {
    if (!profile) return
    setEditTarget(null)
    setForm(defaultSlotForm(profile, modes))
    setFormErrors({})
    setFormError(null)
    setFormOpen(true)
  }

  const openEditDialog = (slot: OperatorSlot) => {
    setEditTarget(slot)
    setForm({
      date: slot.date,
      startTime: slot.startTime,
      endTime: slot.endTime,
      consultationFee: String(slot.consultationFee),
      mode: slot.mode,
    })
    setFormErrors({})
    setFormError(null)
    setFormOpen(true)
  }

  const handleFormDialogChange = (open: boolean) => {
    if (!open && !formBusy) {
      setFormOpen(false)
      setEditTarget(null)
      setForm(null)
    }
  }

  const updateFormField = <K extends keyof SlotFormState>(
    key: K,
    value: SlotFormState[K]
  ) => {
    setForm((current) => (current ? { ...current, [key]: value } : current))
    setFormErrors((current) => {
      if (!current[key]) return current
      return { ...current, [key]: undefined }
    })
    if (formError) setFormError(null)
  }

  const handleSubmitForm = async () => {
    if (!form) return
    const { errors, input } = validateSlotForm(form, modes)
    if (!input) {
      setFormErrors(errors)
      return
    }
    setFormBusy(true)
    setFormError(null)
    try {
      if (editTarget) {
        await updateOperatorSlot(editTarget.id, input)
        toast.success("Slot updated", {
          description: "The new time, fee and mode are live for patients.",
        })
      } else {
        await createOperatorSlot(input)
        toast.success("Slot created", {
          description: "The slot is now available for patients to book.",
        })
      }
      setFormOpen(false)
      setEditTarget(null)
      setForm(null)
      setPage(1)
      refresh()
    } catch (err) {
      const message =
        err instanceof ApiClientError ? err.message : "Unable to save this slot."
      setFormError(message)
      toast.error("Could not save slot", { description: message })
    } finally {
      setFormBusy(false)
    }
  }

  // ---- Bulk create dialog ----
  const [bulkOpen, setBulkOpen] = useState(false)
  const [bulkForm, setBulkForm] = useState<BulkFormState | null>(null)
  const [bulkError, setBulkError] = useState<string | null>(null)
  const [bulkBusy, setBulkBusy] = useState(false)

  const bulkPreview = useMemo(() => {
    if (!bulkForm) return { slots: [], error: null as string | null }
    return generateBulkSlots(bulkForm, modes)
  }, [bulkForm, modes])

  const bulkDayCount = useMemo(() => {
    if (bulkPreview.slots.length === 0) return 0
    return new Set(bulkPreview.slots.map((slot) => slot.date)).size
  }, [bulkPreview.slots])

  const openBulkDialog = () => {
    if (!profile) return
    setBulkForm(defaultBulkForm(profile, modes))
    setBulkError(null)
    setBulkOpen(true)
  }

  const handleBulkDialogChange = (open: boolean) => {
    if (!open && !bulkBusy) {
      setBulkOpen(false)
      setBulkForm(null)
    }
  }

  const updateBulkField = <K extends keyof BulkFormState>(
    key: K,
    value: BulkFormState[K]
  ) => {
    setBulkForm((current) => (current ? { ...current, [key]: value } : current))
    if (bulkError) setBulkError(null)
  }

  const toggleBulkWeekday = (value: number) => {
    if (!bulkForm) return
    const exists = bulkForm.weekdays.includes(value)
    const next = exists
      ? bulkForm.weekdays.filter((day) => day !== value)
      : [...bulkForm.weekdays, value].sort((a, b) => a - b)
    updateBulkField("weekdays", next)
  }

  const handleSubmitBulk = async () => {
    if (!bulkForm) return
    if (bulkPreview.error || bulkPreview.slots.length === 0) {
      setBulkError(bulkPreview.error ?? "Add at least one slot to create.")
      return
    }
    setBulkBusy(true)
    setBulkError(null)
    try {
      const created = await createOperatorSlotsBulk(bulkPreview.slots)
      toast.success(`${created.length} slot${created.length === 1 ? "" : "s"} created`, {
        description: "Patients can now see and book these times.",
      })
      setBulkOpen(false)
      setBulkForm(null)
      setPage(1)
      refresh()
    } catch (err) {
      const message =
        err instanceof ApiClientError ? err.message : "Unable to create slots."
      setBulkError(message)
      toast.error("Could not create slots", { description: message })
    } finally {
      setBulkBusy(false)
    }
  }

  // ---- Delete / block ----
  const [deleteTarget, setDeleteTarget] = useState<OperatorSlot | null>(null)
  const [deleteBusy, setDeleteBusy] = useState(false)
  const [togglingId, setTogglingId] = useState<string | null>(null)

  const handleDeleteSlot = async () => {
    if (!deleteTarget) return
    setDeleteBusy(true)
    try {
      await deleteOperatorSlot(deleteTarget.id)
      toast.success("Slot deleted", {
        description: "The slot has been removed from your schedule.",
      })
      setDeleteTarget(null)
      refresh()
    } catch (err) {
      toast.error("Could not delete slot", {
        description:
          err instanceof ApiClientError ? err.message : "Please try again.",
      })
      refresh()
    } finally {
      setDeleteBusy(false)
    }
  }

  const handleToggleBlock = async (slot: OperatorSlot, blocked: boolean) => {
    setTogglingId(slot.id)
    try {
      await setOperatorSlotBlocked(slot.id, blocked)
      toast.success(blocked ? "Slot blocked" : "Slot unblocked", {
        description: blocked
          ? "Patients can no longer book this time."
          : "This time is available for patients again.",
      })
      refresh()
    } catch (err) {
      toast.error(blocked ? "Could not block slot" : "Could not unblock slot", {
        description:
          err instanceof ApiClientError ? err.message : "Please try again.",
      })
      refresh()
    } finally {
      setTogglingId(null)
    }
  }

  if (profileLoading) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Schedule"
          title="Slot management"
          description="Manage your consultation slots, fees and availability."
          icon={CalendarDays}
        />
        <SlotsTableSkeleton />
      </div>
    )
  }

  if (profileError) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Schedule"
          title="Slot management"
          description="Manage your consultation slots, fees and availability."
          icon={CalendarDays}
        />
        <ErrorState
          title="Unable to load your provider profile"
          message={profileError}
          onRetry={handleRetryProfile}
        />
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Schedule"
          title="Slot management"
          description="Manage your consultation slots, fees and availability."
          icon={CalendarDays}
        />
        <EmptyState
          icon={Stethoscope}
          title="Create your provider profile first"
          description="Slot management unlocks after you create your doctor or clinic profile and receive admin approval."
          action={
            <Button nativeButton={false} render={<Link href="/operator/profile" />}>
              Set up provider profile
            </Button>
          }
        />
      </div>
    )
  }

  if (!eligible) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Schedule"
          title="Slot management"
          description={`Manage consultation slots for ${profile.name}.`}
          icon={CalendarDays}
        />
        <Alert variant="warning" className="p-5">
          <Clock3 className="size-5" />
          <AlertTitle>Slot management is locked</AlertTitle>
          <AlertDescription className="mt-1">
            Your provider profile is not currently approved and active. Only approved,
            active providers can publish bookable slots.
          </AlertDescription>
          <div className="col-start-2 mt-3 flex flex-wrap items-center gap-2">
            <VerificationStatusBadge status={profile.verificationStatus} />
            <Button
              size="sm"
              variant="outline"
              nativeButton={false}
              render={<Link href="/operator/profile" />}
            >
              View provider profile
            </Button>
            <Button
              size="sm"
              variant="outline"
              nativeButton={false}
              render={<Link href="/operator" />}
            >
              Application status
            </Button>
          </div>
        </Alert>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Schedule"
        title="Slot management"
        description={`Publish and manage consultation slots for ${profile.name}. Patients only see and book slots that are available and in the future.`}
        icon={CalendarDays}
        actions={
          <>
            <Button variant="outline" onClick={refresh} disabled={loading}>
              <RefreshCw className={cn(loading && "animate-spin")} />
              Refresh
            </Button>
            <Button variant="outline" onClick={openBulkDialog}>
              <Layers />
              Bulk create
            </Button>
            <Button onClick={openCreateDialog}>
              <Plus />
              Add slot
            </Button>
          </>
        }
      />

      <Card className="rounded-3xl">
        <CardHeader className="gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="info">
              <Stethoscope />
              {profile.name}
            </Badge>
            {profile.clinic ? (
              <Badge variant="outline" className="font-medium">
                <Building2 />
                {profile.clinic.name}
              </Badge>
            ) : null}
            <Badge variant="outline" className="font-medium">
              {profile.providerType === "doctor" ? "Doctor" : "Clinic"}
            </Badge>
            <VerificationStatusBadge status={profile.verificationStatus} />
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_auto]">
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
              <Label htmlFor="slot-status-filter">Status</Label>
              <Select
                id="slot-status-filter"
                value={status}
                onChange={(event) => {
                  setStatus(event.target.value as SlotStatus | "all")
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
              <Label htmlFor="slot-date-filter">Date</Label>
              <Input
                id="slot-date-filter"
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
                disabled={scope === "upcoming" && status === "all" && !date}
              >
                Clear filters
              </Button>
            </div>
          </div>

          <p className="text-xs text-muted-foreground">
            {loading
              ? "Loading slots..."
              : `${pagination.total} slot${pagination.total === 1 ? "" : "s"} match the current filters.`}
          </p>
        </CardHeader>
      </Card>

      {loading ? (
        <SlotsTableSkeleton />
      ) : error ? (
        <ErrorState
          title="Unable to load slots"
          message={error}
          onRetry={() => {
            setError(null)
            refresh()
          }}
        />
      ) : slots.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title="No slots match these filters"
          description="Create a single slot or generate a bulk schedule. Slots you publish will appear here and on your public doctor profile."
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Button size="sm" variant="outline" onClick={clearFilters}>
                Clear filters
              </Button>
              <Button size="sm" onClick={openCreateDialog}>
                <Plus />
                Add slot
              </Button>
            </div>
          }
        />
      ) : (
        <>
          <Card className="overflow-hidden rounded-3xl">
            <CardContent className="p-0">
              <Table className="min-w-[820px]">
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Time</TableHead>
                    <TableHead>Mode</TableHead>
                    <TableHead>Fee</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {slots.map((slot) => {
                    const toggling = togglingId === slot.id
                    return (
                      <TableRow key={slot.id}>
                        <TableCell>
                          <div className="space-y-0.5">
                            <p className="font-semibold text-foreground">
                              {formatDateOnly(slot.date, { weekday: true })}
                            </p>
                            {slot.clinic ? (
                              <p className="flex items-center gap-1 text-xs text-muted-foreground">
                                <Building2 className="size-3" />
                                {slot.clinic.name}
                              </p>
                            ) : null}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-medium text-foreground">
                              {formatTimeRange(slot.startTime, slot.endTime)}
                            </span>
                            {slot.isPast ? (
                              <Badge variant="secondary">Past</Badge>
                            ) : null}
                          </div>
                        </TableCell>
                        <TableCell>
                          <ModeBadge mode={slot.mode} />
                        </TableCell>
                        <TableCell className="font-semibold text-foreground">
                          {formatFee(slot.consultationFee)}
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <SlotStatusBadge status={slot.status} />
                            {slot.status === "booked" ? (
                              <p className="text-[11px] text-muted-foreground">
                                Linked to an appointment
                              </p>
                            ) : null}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap items-center justify-end gap-1.5">
                            {slot.canEdit ? (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => openEditDialog(slot)}
                              >
                                <Pencil />
                                Edit
                              </Button>
                            ) : null}
                            {slot.canBlock ? (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => void handleToggleBlock(slot, true)}
                                disabled={toggling}
                              >
                                {toggling ? (
                                  <Spinner className="size-3.5" />
                                ) : (
                                  <Ban />
                                )}
                                Block
                              </Button>
                            ) : null}
                            {slot.canUnblock ? (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => void handleToggleBlock(slot, false)}
                                disabled={toggling}
                              >
                                {toggling ? (
                                  <Spinner className="size-3.5" />
                                ) : (
                                  <Unlock />
                                )}
                                Unblock
                              </Button>
                            ) : null}
                            {slot.canDelete ? (
                              <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => setDeleteTarget(slot)}
                              >
                                <Trash2 />
                                Delete
                              </Button>
                            ) : null}
                            {!slot.canEdit && !slot.canDelete && !slot.canBlock && !slot.canUnblock ? (
                              <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                                <Lock className="size-3.5" />
                                {slot.status === "booked" ? "Locked by booking" : "Past slot"}
                              </span>
                            ) : null}
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })}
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

      {/* Create / edit dialog */}
      <Dialog open={formOpen} onOpenChange={handleFormDialogChange}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          {form ? (
            <>
              <DialogHeader>
                <span className="mb-1 inline-flex size-11 items-center justify-center rounded-2xl bg-primary-soft text-primary-strong">
                  {editTarget ? (
                    <Pencil className="size-5" />
                  ) : (
                    <CalendarPlus className="size-5" />
                  )}
                </span>
                <DialogTitle>
                  {editTarget ? "Edit slot" : "Create a consultation slot"}
                </DialogTitle>
                <DialogDescription>
                  {editTarget
                    ? "Update this unbooked future slot. Overlapping slots are not allowed."
                    : "Publish one bookable time. It appears on your public doctor profile immediately."}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="slot-date">Date</Label>
                  <Input
                    id="slot-date"
                    type="date"
                    min={todayDateString()}
                    value={form.date}
                    onChange={(event) => updateFormField("date", event.target.value)}
                    aria-invalid={formErrors.date ? true : undefined}
                    disabled={formBusy}
                  />
                  <FieldError id="slot-date" message={formErrors.date} />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="slot-start-time">Start time</Label>
                    <Input
                      id="slot-start-time"
                      type="time"
                      value={form.startTime}
                      onChange={(event) =>
                        updateFormField("startTime", event.target.value)
                      }
                      aria-invalid={formErrors.startTime ? true : undefined}
                      disabled={formBusy}
                    />
                    <FieldError id="slot-start-time" message={formErrors.startTime} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="slot-end-time">End time</Label>
                    <Input
                      id="slot-end-time"
                      type="time"
                      value={form.endTime}
                      onChange={(event) => updateFormField("endTime", event.target.value)}
                      aria-invalid={formErrors.endTime ? true : undefined}
                      disabled={formBusy}
                    />
                    <FieldError id="slot-end-time" message={formErrors.endTime} />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="slot-fee">Consultation fee (USD)</Label>
                    <Input
                      id="slot-fee"
                      type="number"
                      min={0}
                      step={1}
                      inputMode="decimal"
                      value={form.consultationFee}
                      onChange={(event) =>
                        updateFormField("consultationFee", event.target.value)
                      }
                      aria-invalid={formErrors.consultationFee ? true : undefined}
                      disabled={formBusy}
                    />
                    <FieldError id="slot-fee" message={formErrors.consultationFee} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="slot-mode">Consultation mode</Label>
                    <Select
                      id="slot-mode"
                      value={form.mode}
                      onChange={(event) =>
                        updateFormField("mode", event.target.value as ConsultationMode)
                      }
                      disabled={formBusy}
                    >
                      {modes.map((mode) => (
                        <option key={mode} value={mode}>
                          {CONSULTATION_MODE_LABELS[mode]}
                        </option>
                      ))}
                    </Select>
                    <FieldError id="slot-mode" message={formErrors.mode} />
                  </div>
                </div>

                {formError ? (
                  <Alert variant="destructive">
                    <AlertCircle />
                    <AlertDescription>{formError}</AlertDescription>
                  </Alert>
                ) : (
                  <p className="flex items-start gap-1.5 text-xs leading-relaxed text-muted-foreground">
                    <Clock3 className="mt-0.5 size-3.5 shrink-0 text-primary" />
                    Slots must be in the future and cannot overlap another slot for the
                    same provider. Booked slots stay locked until the appointment is
                    cancelled.
                  </p>
                )}
              </div>

              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => handleFormDialogChange(false)}
                  disabled={formBusy}
                >
                  Cancel
                </Button>
                <Button onClick={() => void handleSubmitForm()} disabled={formBusy}>
                  {formBusy ? (
                    <Spinner className="size-4 [&>span:first-child]:border-white/25 [&>span:last-child]:border-t-white dark:[&>span:first-child]:border-brand-deep/25 dark:[&>span:last-child]:border-t-brand-deep" />
                  ) : editTarget ? (
                    <Pencil />
                  ) : (
                    <Plus />
                  )}
                  {formBusy ? "Saving..." : editTarget ? "Save changes" : "Create slot"}
                </Button>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      {/* Bulk create dialog */}
      <Dialog open={bulkOpen} onOpenChange={handleBulkDialogChange}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          {bulkForm ? (
            <>
              <DialogHeader>
                <span className="mb-1 inline-flex size-11 items-center justify-center rounded-2xl bg-primary-soft text-primary-strong">
                  <Layers className="size-5" />
                </span>
                <DialogTitle>Bulk create slots</DialogTitle>
                <DialogDescription>
                  Generate multiple consultation slots from a weekly schedule. The entire
                  batch is rejected if any slot overlaps an existing slot.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="bulk-from-date">Start date</Label>
                    <Input
                      id="bulk-from-date"
                      type="date"
                      min={todayDateString()}
                      value={bulkForm.fromDate}
                      onChange={(event) =>
                        updateBulkField("fromDate", event.target.value)
                      }
                      disabled={bulkBusy}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="bulk-to-date">End date</Label>
                    <Input
                      id="bulk-to-date"
                      type="date"
                      min={bulkForm.fromDate || todayDateString()}
                      value={bulkForm.toDate}
                      onChange={(event) => updateBulkField("toDate", event.target.value)}
                      disabled={bulkBusy}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Days of week</Label>
                  <div className="flex flex-wrap gap-1.5">
                    {WEEKDAY_OPTIONS.map((day) => {
                      const active = bulkForm.weekdays.includes(day.value)
                      return (
                        <button
                          key={day.value}
                          type="button"
                          aria-pressed={active}
                          onClick={() => toggleBulkWeekday(day.value)}
                          disabled={bulkBusy}
                          className={cn(
                            "min-w-12 rounded-xl border px-3 py-2 text-xs font-semibold transition-all outline-none focus-visible:ring-4 focus-visible:ring-primary/20 disabled:opacity-60",
                            active
                              ? "border-transparent bg-gradient-to-br from-brand-teal to-primary-strong text-white shadow-soft dark:text-brand-deep"
                              : "border-border/70 bg-card text-muted-foreground hover:border-primary/35 hover:bg-primary-soft/40 hover:text-foreground"
                          )}
                        >
                          {day.label}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="bulk-start-time">Day starts</Label>
                    <Input
                      id="bulk-start-time"
                      type="time"
                      value={bulkForm.startTime}
                      onChange={(event) =>
                        updateBulkField("startTime", event.target.value)
                      }
                      disabled={bulkBusy}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="bulk-end-time">Day ends</Label>
                    <Input
                      id="bulk-end-time"
                      type="time"
                      value={bulkForm.endTime}
                      onChange={(event) => updateBulkField("endTime", event.target.value)}
                      disabled={bulkBusy}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="bulk-duration">Slot duration</Label>
                    <Select
                      id="bulk-duration"
                      value={bulkForm.duration}
                      onChange={(event) =>
                        updateBulkField("duration", event.target.value)
                      }
                      disabled={bulkBusy}
                    >
                      {DURATION_OPTIONS.map((duration) => (
                        <option key={duration} value={duration}>
                          {duration} minutes
                        </option>
                      ))}
                    </Select>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="bulk-fee">Consultation fee (USD)</Label>
                    <Input
                      id="bulk-fee"
                      type="number"
                      min={0}
                      step={1}
                      inputMode="decimal"
                      value={bulkForm.consultationFee}
                      onChange={(event) =>
                        updateBulkField("consultationFee", event.target.value)
                      }
                      disabled={bulkBusy}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="bulk-mode">Consultation mode</Label>
                    <Select
                      id="bulk-mode"
                      value={bulkForm.mode}
                      onChange={(event) =>
                        updateBulkField("mode", event.target.value as ConsultationMode)
                      }
                      disabled={bulkBusy}
                    >
                      {modes.map((mode) => (
                        <option key={mode} value={mode}>
                          {CONSULTATION_MODE_LABELS[mode]}
                        </option>
                      ))}
                    </Select>
                  </div>
                </div>

                {bulkError || bulkPreview.error ? (
                  <Alert variant="destructive">
                    <AlertCircle />
                    <AlertDescription>
                      {bulkError ?? bulkPreview.error}
                    </AlertDescription>
                  </Alert>
                ) : (
                  <div className="rounded-2xl border border-primary/20 bg-primary-soft/40 px-4 py-3">
                    <p className="flex items-center gap-2 text-sm font-bold text-foreground">
                      <CalendarPlus className="size-4 text-primary" />
                      {bulkPreview.slots.length} slot
                      {bulkPreview.slots.length === 1 ? "" : "s"} across {bulkDayCount}{" "}
                      day{bulkDayCount === 1 ? "" : "s"}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      {formatTimeRange(bulkForm.startTime, bulkForm.endTime)} ·{" "}
                      {bulkForm.duration} minute visits ·{" "}
                      {CONSULTATION_MODE_LABELS[bulkForm.mode]} ·{" "}
                      {formatFee(Number(bulkForm.consultationFee) || 0)}. Maximum{" "}
                      {MAX_BULK_SLOTS} slots per batch.
                    </p>
                  </div>
                )}
              </div>

              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => handleBulkDialogChange(false)}
                  disabled={bulkBusy}
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => void handleSubmitBulk()}
                  disabled={
                    bulkBusy ||
                    Boolean(bulkPreview.error) ||
                    bulkPreview.slots.length === 0
                  }
                >
                  {bulkBusy ? (
                    <Spinner className="size-4 [&>span:first-child]:border-white/25 [&>span:last-child]:border-t-white dark:[&>span:first-child]:border-brand-deep/25 dark:[&>span:last-child]:border-t-brand-deep" />
                  ) : (
                    <Layers />
                  )}
                  {bulkBusy
                    ? "Creating..."
                    : `Create ${bulkPreview.slots.length || ""} slot${bulkPreview.slots.length === 1 ? "" : "s"}`}
                </Button>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open && !deleteBusy) setDeleteTarget(null)
        }}
        title="Delete this slot?"
        description={
          deleteTarget
            ? `The ${formatDateOnly(deleteTarget.date, { weekday: true })} slot at ${formatTimeRange(deleteTarget.startTime, deleteTarget.endTime)} will be removed from your schedule. Booked slots cannot be deleted.`
            : ""
        }
        confirmLabel="Delete slot"
        variant="destructive"
        icon={Trash2}
        loading={deleteBusy}
        onConfirm={() => void handleDeleteSlot()}
      />
    </div>
  )
}
