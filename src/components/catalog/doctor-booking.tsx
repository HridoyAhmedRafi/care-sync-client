"use client"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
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
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Spinner } from "@/components/shared/loading-state"
import { AppointmentStatusBadge } from "@/components/shared/status-badge"
import { ApiClientError } from "@/lib/api"
import { bookAppointment, fetchDoctorAvailability, fetchDoctorSlots } from "@/lib/appointments"
import { authClient } from "@/lib/auth-client"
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
  Appointment,
  PublicSlot,
  SlotAvailabilityDay,
} from "@/types/appointments"
import type { Role } from "@/types/auth"
import type { PublicProvider } from "@/types/catalog"
import { cn } from "cn"
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CalendarDays,
  CalendarX,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  MapPin,
  ShieldCheck,
  Video,
  Wallet,
} from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"
import { toast } from "sonner"

const WINDOW_DAYS = 10
const WINDOW_COUNT = 3
const AVAILABILITY_RANGE_DAYS = WINDOW_DAYS * WINDOW_COUNT - 1

function getDayParts(value: string) {
  const date = parseDateOnly(value)
  if (!date) return { weekday: "", day: "", month: "" }
  return {
    weekday: new Intl.DateTimeFormat("en-US", { weekday: "short" }).format(date),
    day: new Intl.DateTimeFormat("en-US", { day: "numeric" }).format(date),
    month: new Intl.DateTimeFormat("en-US", { month: "short" }).format(date),
  }
}

function formatError(error: unknown, fallback: string): string {
  return error instanceof ApiClientError ? error.message : fallback
}

function SlotCard({
  slot,
  onSelect,
}: {
  slot: PublicSlot
  onSelect: () => void
}) {
  const unavailableLabel =
    slot.status === "booked"
      ? "Booked"
      : slot.status === "blocked"
        ? "Blocked"
        : "Unavailable"

  return (
    <button
      type="button"
      disabled={!slot.available}
      onClick={onSelect}
      aria-label={
        slot.available
          ? `Book ${formatTimeRange(slot.startTime, slot.endTime)} ${CONSULTATION_MODE_LABELS[slot.mode]} consultation for ${formatFee(slot.consultationFee)}`
          : `${formatTimeRange(slot.startTime, slot.endTime)} slot is ${unavailableLabel.toLowerCase()}`
      }
      className={cn(
        "group flex w-full flex-col gap-3 rounded-2xl border p-4 text-left transition-all duration-200 outline-none focus-visible:ring-4 focus-visible:ring-primary/20",
        slot.available
          ? "cursor-pointer border-primary/20 bg-card shadow-2xs hover:-translate-y-0.5 hover:border-primary/50 hover:bg-primary-soft/35 hover:shadow-soft"
          : "cursor-not-allowed border-border/60 bg-muted/30 opacity-75"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <span
          className={cn(
            "text-sm font-bold tracking-tight",
            slot.available ? "text-foreground" : "text-muted-foreground"
          )}
        >
          {formatTimeRange(slot.startTime, slot.endTime)}
        </span>
        {slot.available ? (
          <Badge variant="success">
            <CheckCircle2 />
            Available
          </Badge>
        ) : slot.status === "booked" ? (
          <Badge variant="info">
            <CalendarDays />
            Booked
          </Badge>
        ) : slot.status === "blocked" ? (
          <Badge variant="secondary">
            <CalendarX />
            Blocked
          </Badge>
        ) : (
          <Badge variant="secondary">
            <Clock3 />
            {unavailableLabel}
          </Badge>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
          <Wallet className="size-3.5 text-primary" />
          {formatFee(slot.consultationFee)}
        </span>
        <span className="inline-flex items-center gap-1.5">
          {slot.mode === "online" ? (
            <Video className="size-3.5 text-primary" />
          ) : (
            <MapPin className="size-3.5 text-primary" />
          )}
          {CONSULTATION_MODE_LABELS[slot.mode]}
        </span>
        {slot.clinic ? (
          <span className="inline-flex min-w-0 items-center gap-1.5">
            <Building2 className="size-3.5 shrink-0 text-primary" />
            <span className="truncate">{slot.clinic.name}</span>
          </span>
        ) : null}
      </div>

      {slot.available ? (
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary-strong">
          Select to book
          <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
        </span>
      ) : (
        <span className="text-[11px] font-medium text-muted-foreground">
          This time can no longer be booked.
        </span>
      )}
    </button>
  )
}

function SlotsSkeleton() {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" role="status" aria-label="Loading slots">
      {[1, 2, 3, 4, 5, 6].map((item) => (
        <div key={item} className="space-y-3 rounded-2xl border border-border/70 bg-card p-4">
          <div className="flex items-center justify-between gap-2">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-5 w-20 rounded-full" />
          </div>
          <Skeleton className="h-3 w-36" />
          <Skeleton className="h-3 w-24" />
        </div>
      ))}
    </div>
  )
}

export function DoctorBooking({ doctor }: { doctor: PublicProvider }) {
  const { data: session, isPending: sessionPending } = authClient.useSession()
  const sessionRole = (session?.user as { role?: Role } | undefined)?.role
  const isPatient = Boolean(session) && sessionRole === "user"
  const returnPath = `/doctors/${doctor.slug}`
  const loginHref = `/login?next=${encodeURIComponent(returnPath)}`
  const registerHref = `/register?next=${encodeURIComponent(returnPath)}`

  const [baseDate] = useState(() => todayDateString())
  const [windowIndex, setWindowIndex] = useState(0)
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  const [availability, setAvailability] = useState<SlotAvailabilityDay[]>([])
  const [availabilityLoadedKey, setAvailabilityLoadedKey] = useState<string | null>(null)
  const [availabilityError, setAvailabilityError] = useState<string | null>(null)

  const availabilityKey = `${doctor.id}|${baseDate}|${reloadKey}`
  const availabilityLoading = availabilityLoadedKey !== availabilityKey

  useEffect(() => {
    let active = true
    const rangeEnd = addDaysToDateString(baseDate, AVAILABILITY_RANGE_DAYS)
    fetchDoctorAvailability(doctor.id, baseDate, rangeEnd)
      .then((data) => {
        if (!active) return
        setAvailability(data.dates)
        setAvailabilityError(null)
        setAvailabilityLoadedKey(availabilityKey)
      })
      .catch((err) => {
        if (!active) return
        setAvailability([])
        setAvailabilityError(formatError(err, "Unable to load doctor availability."))
        setAvailabilityLoadedKey(availabilityKey)
      })
    return () => {
      active = false
    }
  }, [doctor.id, baseDate, reloadKey, availabilityKey])

  const windowStart = addDaysToDateString(baseDate, windowIndex * WINDOW_DAYS)
  const windowEnd = addDaysToDateString(windowStart, WINDOW_DAYS - 1)
  const visibleDays = availability.filter(
    (day) => day.date >= windowStart && day.date < addDaysToDateString(windowStart, WINDOW_DAYS)
  )
  const firstAvailableDate = visibleDays.find((day) => day.availableSlots > 0)?.date
  const defaultDate = firstAvailableDate ?? windowStart
  const activeDate =
    selectedDate && visibleDays.some((day) => day.date === selectedDate)
      ? selectedDate
      : defaultDate

  const [slots, setSlots] = useState<PublicSlot[]>([])
  const [slotsLoadedKey, setSlotsLoadedKey] = useState<string | null>(null)
  const [slotsError, setSlotsError] = useState<string | null>(null)

  const slotsKey = `${doctor.id}|${activeDate}|${reloadKey}`
  const slotsLoading =
    availabilityLoading || availabilityLoadedKey === null || slotsLoadedKey !== slotsKey

  useEffect(() => {
    if (availabilityLoading || availabilityLoadedKey === null) return
    let active = true
    fetchDoctorSlots(doctor.id, activeDate)
      .then((data) => {
        if (!active) return
        setSlots(data.slots)
        setSlotsError(null)
        setSlotsLoadedKey(slotsKey)
      })
      .catch((err) => {
        if (!active) return
        setSlots([])
        setSlotsError(formatError(err, "Unable to load slots for this date."))
        setSlotsLoadedKey(slotsKey)
      })
    return () => {
      active = false
    }
  }, [doctor.id, activeDate, availabilityLoading, availabilityLoadedKey, reloadKey, slotsKey])

  const [selectedSlot, setSelectedSlot] = useState<PublicSlot | null>(null)
  const [symptoms, setSymptoms] = useState("")
  const [symptomsError, setSymptomsError] = useState<string | null>(null)
  const [booking, setBooking] = useState(false)
  const [bookingError, setBookingError] = useState<string | null>(null)
  const [bookedAppointment, setBookedAppointment] = useState<Appointment | null>(null)

  const handleRetryAvailability = () => {
    setAvailabilityError(null)
    setReloadKey((value) => value + 1)
  }

  const handleSelectSlot = (slot: PublicSlot) => {
    setBookingError(null)
    setSymptomsError(null)
    setSelectedSlot(slot)
  }

  const handleBookingDialogChange = (open: boolean) => {
    if (!open && !booking) {
      setSelectedSlot(null)
      setBookingError(null)
      setSymptomsError(null)
      setSymptoms("")
    }
  }

  const handleConfirmBooking = async () => {
    if (!selectedSlot) return
    const trimmedSymptoms = symptoms.trim()
    if (!trimmedSymptoms) {
      setSymptomsError("Please describe your symptoms or reason for visit.")
      setBookingError(null)
      return
    }
    setBooking(true)
    setBookingError(null)
    setSymptomsError(null)
    try {
      const appointment = await bookAppointment(selectedSlot.id, trimmedSymptoms)
      setSelectedSlot(null)
      setSymptoms("")
      setBookedAppointment(appointment)
      setReloadKey((value) => value + 1)
      toast.success("Appointment booked", {
        description: `Your appointment code is ${appointment.code}.`,
      })
    } catch (err) {
      const message = formatError(err, "Unable to book this slot. Please try again.")
      setBookingError(message)
      if (err instanceof ApiClientError && err.status === 409) {
        setReloadKey((value) => value + 1)
      }
      toast.error("Booking failed", { description: message })
    } finally {
      setBooking(false)
    }
  }

  return (
    <Card id="book-appointment" className="scroll-mt-24 rounded-3xl">
      <CardHeader className="gap-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1">
            <CardTitle className="flex items-center gap-2 text-lg">
              <span className="inline-flex size-8 items-center justify-center rounded-xl bg-primary-soft text-primary-strong">
                <CalendarDays className="size-4.5" />
              </span>
              Book an appointment
            </CardTitle>
            <CardDescription>
              Pick a date to see live availability. Times, fees and consultation modes
              come directly from {doctor.name}&apos;s published schedule.
            </CardDescription>
          </div>
          {!availabilityLoading && !availabilityError ? (
            <Badge variant="outline" className="font-medium">
              <ShieldCheck />
              Verified specialist
            </Badge>
          ) : null}
        </div>
      </CardHeader>

      <CardContent className="space-y-5">
        {availabilityLoading ? (
          <div className="space-y-4" role="status" aria-label="Loading availability">
            <div className="flex items-center justify-between gap-3">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-8 w-24 rounded-lg" />
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5 lg:grid-cols-10">
              {Array.from({ length: WINDOW_DAYS }, (_, index) => (
                <Skeleton key={index} className="h-21 rounded-2xl" />
              ))}
            </div>
          </div>
        ) : availabilityError ? (
          <div
            role="alert"
            className="flex flex-col items-start gap-4 rounded-2xl border border-destructive/25 bg-destructive/6 p-5 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-3.5">
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-destructive/12 text-destructive">
                <AlertCircle className="size-5" />
              </span>
              <div>
                <h3 className="text-sm font-bold tracking-tight text-foreground">
                  Unable to load availability
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {availabilityError}
                </p>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={handleRetryAvailability}>
              Try again
            </Button>
          </div>
        ) : (
          <>
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold text-foreground">Choose a date</p>
                <div className="flex items-center gap-1.5">
                  <span className="mr-1 text-xs font-medium text-muted-foreground">
                    {formatDateOnly(windowStart, { year: false })} –{" "}
                    {formatDateOnly(windowEnd, { year: false })}
                  </span>
                  <Button
                    variant="outline"
                    size="icon-sm"
                    onClick={() => {
                      setWindowIndex((value) => Math.max(0, value - 1))
                      setSelectedDate(null)
                    }}
                    disabled={windowIndex <= 0}
                    aria-label="Previous dates"
                  >
                    <ChevronLeft />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon-sm"
                    onClick={() => {
                      setWindowIndex((value) => Math.min(WINDOW_COUNT - 1, value + 1))
                      setSelectedDate(null)
                    }}
                    disabled={windowIndex >= WINDOW_COUNT - 1}
                    aria-label="Next dates"
                  >
                    <ChevronRight />
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-5 lg:grid-cols-10">
                {visibleDays.map((day) => {
                  const parts = getDayParts(day.date)
                  const active = day.date === activeDate
                  const hasAvailable = day.availableSlots > 0
                  return (
                    <button
                      key={day.date}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedDate(day.date)}
                      className={cn(
                        "flex flex-col items-center gap-0.5 rounded-2xl border px-2 py-3 text-center transition-all duration-200 outline-none focus-visible:ring-4 focus-visible:ring-primary/20",
                        active
                          ? "border-transparent bg-gradient-to-br from-brand-teal to-primary-strong text-white shadow-soft dark:text-brand-deep"
                          : hasAvailable
                            ? "border-primary/20 bg-card text-foreground hover:-translate-y-0.5 hover:border-primary/45 hover:bg-primary-soft/40"
                            : "border-border/60 bg-muted/30 text-muted-foreground hover:border-border hover:bg-muted/50"
                      )}
                    >
                      <span
                        className={cn(
                          "text-[10px] font-bold tracking-wide uppercase",
                          active ? "text-white/70" : "text-muted-foreground"
                        )}
                      >
                        {parts.weekday}
                      </span>
                      <span className="text-lg leading-none font-extrabold">{parts.day}</span>
                      <span
                        className={cn(
                          "text-[10px] font-semibold",
                          active ? "text-white/75" : "text-muted-foreground"
                        )}
                      >
                        {parts.month}
                      </span>
                      <span
                        className={cn(
                          "mt-1 inline-flex items-center gap-1 text-[10px] font-semibold",
                          active
                            ? "text-white"
                            : hasAvailable
                              ? "text-success"
                              : "text-muted-foreground"
                        )}
                      >
                        <span
                          aria-hidden="true"
                          className={cn(
                            "size-1.5 rounded-full",
                            active
                              ? "bg-brand-mint"
                              : hasAvailable
                                ? "bg-success"
                                : "bg-muted-foreground/40"
                          )}
                        />
                        {hasAvailable ? `${day.availableSlots} open` : "No slots"}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            <Separator />

            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    Available times on {formatDateOnly(activeDate, { weekday: true })}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Unavailable times are shown so you can see the full schedule.
                  </p>
                </div>
                {!slotsLoading && !slotsError && slots.length > 0 ? (
                  <Badge variant="outline" className="font-medium">
                    <Clock3 />
                    {slots.filter((slot) => slot.available).length} available
                  </Badge>
                ) : null}
              </div>

              {slotsLoading ? (
                <SlotsSkeleton />
              ) : slotsError ? (
                <div
                  role="alert"
                  className="flex flex-col items-start gap-4 rounded-2xl border border-destructive/25 bg-destructive/6 p-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-3.5">
                    <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-destructive/12 text-destructive">
                      <AlertCircle className="size-5" />
                    </span>
                    <div>
                      <h3 className="text-sm font-bold tracking-tight text-foreground">
                        Unable to load slots
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                        {slotsError}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setReloadKey((value) => value + 1)}
                  >
                    Try again
                  </Button>
                </div>
              ) : slots.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card/60 px-6 py-10 text-center">
                  <span className="mb-3 inline-flex size-12 items-center justify-center rounded-2xl border border-primary/15 bg-primary-soft text-primary">
                    <CalendarX className="size-5.5" />
                  </span>
                  <h3 className="text-sm font-bold tracking-tight text-foreground">
                    No slots published for this date
                  </h3>
                  <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">
                    Try another date in the strip above to find an open appointment time.
                  </p>
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {slots.map((slot) => (
                    <SlotCard
                      key={slot.id}
                      slot={slot}
                      onSelect={() => handleSelectSlot(slot)}
                    />
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </CardContent>

      <Dialog open={Boolean(selectedSlot)} onOpenChange={handleBookingDialogChange}>
        <DialogContent className="sm:max-w-md">
          {selectedSlot ? (
            <>
              <DialogHeader>
                <span className="mb-1 inline-flex size-11 items-center justify-center rounded-2xl bg-primary-soft text-primary-strong">
                  <CalendarDays className="size-5" />
                </span>
                <DialogTitle>Confirm your appointment</DialogTitle>
                <DialogDescription>
                  {sessionPending
                    ? "Checking your CareSync session..."
                    : isPatient
                      ? `Book this time with ${doctor.name}. Your appointment will be pending until the provider confirms it.`
                      : session
                        ? "Only patient accounts can book appointments."
                        : "Sign in with a patient account to book this appointment."}
                </DialogDescription>
              </DialogHeader>

              {sessionPending ? (
                <div className="flex items-center gap-2.5 rounded-xl border border-border/60 bg-muted/30 px-3.5 py-3 text-sm text-muted-foreground">
                  <Spinner className="size-4" />
                  Checking your session...
                </div>
              ) : !session ? (
                <div className="space-y-3">
                  <div className="rounded-2xl border border-border/60 bg-muted/25 p-4 text-sm">
                    <p className="font-bold text-foreground">{doctor.name}</p>
                    <p className="mt-1 text-muted-foreground">
                      {formatDateOnly(selectedSlot.date, { weekday: true })} ·{" "}
                      {formatTimeRange(selectedSlot.startTime, selectedSlot.endTime)}
                    </p>
                    <p className="mt-1 text-muted-foreground">
                      {CONSULTATION_MODE_LABELS[selectedSlot.mode]} ·{" "}
                      {formatFee(selectedSlot.consultationFee)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-primary/15 bg-primary-soft/50 px-3.5 py-3 text-xs leading-relaxed text-muted-foreground">
                    <ShieldCheck className="mr-1.5 inline size-3.5 text-primary" />
                    Sign in or create a free patient account to reserve this slot. You will
                    return to this doctor&apos;s page after signing in.
                  </div>
                </div>
              ) : !isPatient ? (
                <Alert variant="warning">
                  <AlertCircle />
                  <AlertTitle>Patient account required</AlertTitle>
                  <AlertDescription>
                    You are signed in with a non-patient account. Use a patient account to
                    book appointments.
                  </AlertDescription>
                </Alert>
              ) : (
                <div className="space-y-3">
                  <div className="space-y-2.5 rounded-2xl border border-border/60 bg-muted/25 p-4 text-sm">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs font-medium text-muted-foreground">Doctor</span>
                      <span className="font-semibold text-foreground">{doctor.name}</span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs font-medium text-muted-foreground">Date</span>
                      <span className="font-semibold text-foreground">
                        {formatDateOnly(selectedSlot.date, { weekday: true })}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs font-medium text-muted-foreground">Time</span>
                      <span className="font-semibold text-foreground">
                        {formatTimeRange(selectedSlot.startTime, selectedSlot.endTime)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs font-medium text-muted-foreground">Mode</span>
                      <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
                        {selectedSlot.mode === "online" ? (
                          <Video className="size-3.5 text-primary" />
                        ) : (
                          <MapPin className="size-3.5 text-primary" />
                        )}
                        {CONSULTATION_MODE_LABELS[selectedSlot.mode]}
                      </span>
                    </div>
                    {selectedSlot.clinic ? (
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-xs font-medium text-muted-foreground">Clinic</span>
                        <span className="text-right font-semibold text-foreground">
                          {selectedSlot.clinic.name}
                        </span>
                      </div>
                    ) : null}
                    <Separator />
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs font-medium text-muted-foreground">
                        Consultation fee
                      </span>
                      <span className="text-base font-extrabold text-foreground">
                        {formatFee(selectedSlot.consultationFee)}
                      </span>
                    </div>
                  </div>

                  {isPatient ? (
                    <div className="space-y-2">
                      <Label htmlFor="appointment-symptoms">
                        Symptoms or reason for visit (required)
                      </Label>
                      <Textarea
                        id="appointment-symptoms"
                        value={symptoms}
                        onChange={(event) => {
                          const value = event.target.value
                          setSymptoms(value)
                          if (symptomsError && value.trim()) setSymptomsError(null)
                        }}
                        maxLength={1000}
                        rows={4}
                        placeholder="Briefly describe what you would like the provider to know"
                        disabled={booking}
                        required
                        aria-required="true"
                        aria-invalid={symptomsError ? true : undefined}
                        aria-describedby={
                          symptomsError
                            ? "appointment-symptoms-error appointment-symptoms-count"
                            : "appointment-symptoms-count"
                        }
                      />
                      {symptomsError ? (
                        <p
                          id="appointment-symptoms-error"
                          role="alert"
                          className="flex items-center gap-1.5 text-xs font-medium text-destructive"
                        >
                          <AlertCircle className="size-3.5 shrink-0" />
                          {symptomsError}
                        </p>
                      ) : null}
                      <p
                        id="appointment-symptoms-count"
                        className="text-[11px] text-muted-foreground"
                      >
                        {symptoms.length}/1000 characters
                      </p>
                    </div>
                  ) : null}

                  {bookingError ? (
                    <Alert variant="destructive">
                      <AlertCircle />
                      <AlertDescription>{bookingError}</AlertDescription>
                    </Alert>
                  ) : (
                    <p className="flex items-start gap-1.5 text-xs leading-relaxed text-muted-foreground">
                      <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-primary" />
                      Your appointment code and status will appear in My Appointments right
                      away. The provider confirms or manages the visit from their queue.
                    </p>
                  )}
                </div>
              )}

              <DialogFooter>
                {!sessionPending && !session ? (
                  <>
                    <Button
                      variant="outline"
                      nativeButton={false}
                      render={<Link href={registerHref} />}
                    >
                      Create account
                    </Button>
                    <Button nativeButton={false} render={<Link href={loginHref} />}>
                      Sign in to book
                      <ArrowRight />
                    </Button>
                  </>
                ) : !sessionPending && !isPatient ? (
                  <Button
                    variant="outline"
                    nativeButton={false}
                    render={<Link href="/dashboard" />}
                  >
                    Back to dashboard
                  </Button>
                ) : (
                  <>
                    <Button
                      variant="outline"
                      onClick={() => handleBookingDialogChange(false)}
                      disabled={booking}
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={() => void handleConfirmBooking()}
                      disabled={booking || sessionPending}
                    >
                      {booking ? (
                        <Spinner className="size-4 [&>span:first-child]:border-white/25 [&>span:last-child]:border-t-white dark:[&>span:first-child]:border-brand-deep/25 dark:[&>span:last-child]:border-t-brand-deep" />
                      ) : (
                        <CheckCircle2 />
                      )}
                      {booking ? "Booking..." : "Confirm booking"}
                    </Button>
                  </>
                )}
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(bookedAppointment)}
        onOpenChange={(open) => {
          if (!open) setBookedAppointment(null)
        }}
      >
        <DialogContent className="sm:max-w-md">
          {bookedAppointment ? (
            <>
              <DialogHeader>
                <span className="mb-1 inline-flex size-11 items-center justify-center rounded-2xl bg-success/12 text-success">
                  <CheckCircle2 className="size-5" />
                </span>
                <DialogTitle>Appointment booked</DialogTitle>
                <DialogDescription>
                  Your slot is reserved. Keep this code handy for your visit.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-3">
                <div className="rounded-2xl border border-primary/20 bg-primary-soft/40 px-4 py-3 text-center">
                  <p className="text-[10px] font-bold tracking-[0.16em] text-primary-strong uppercase">
                    Appointment code
                  </p>
                  <p className="mt-1 font-mono text-xl font-extrabold tracking-wide text-foreground">
                    {bookedAppointment.code}
                  </p>
                </div>

                <div className="space-y-2.5 rounded-2xl border border-border/60 bg-muted/25 p-4 text-sm">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-medium text-muted-foreground">Status</span>
                    <AppointmentStatusBadge status={bookedAppointment.status} />
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-medium text-muted-foreground">Doctor</span>
                    <span className="text-right font-semibold text-foreground">
                      {bookedAppointment.provider.name}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-medium text-muted-foreground">Date &amp; time</span>
                    <span className="text-right font-semibold text-foreground">
                      {formatDateOnly(bookedAppointment.date, { weekday: true })}
                      <br />
                      {formatTimeRange(
                        bookedAppointment.startTime,
                        bookedAppointment.endTime
                      )}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-medium text-muted-foreground">Mode</span>
                    <span className="font-semibold text-foreground">
                      {CONSULTATION_MODE_LABELS[bookedAppointment.mode]}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-medium text-muted-foreground">Fee</span>
                    <span className="font-extrabold text-foreground">
                      {formatFee(bookedAppointment.consultationFee)}
                    </span>
                  </div>
                </div>
              </div>

              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setBookedAppointment(null)}
                >
                  Done
                </Button>
                <Button
                  nativeButton={false}
                  render={<Link href="/appointments" />}
                >
                  View my appointments
                  <ArrowRight />
                </Button>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </Card>
  )
}
