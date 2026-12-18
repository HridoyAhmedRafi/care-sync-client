import type {
  AppointmentStatus,
  SlotStatus,
} from "@/types/appointments"
import type { PaymentStatus } from "@/types/payments"
import type { ConsultationMode, VerificationStatus } from "@/types/catalog"

export function getInitials(name?: string | null): string {
  if (!name) return "CS"
  const parts = name.trim().split(/\s+/).filter(Boolean).slice(0, 2)
  const initials = parts.map((part) => part[0]?.toUpperCase() ?? "").join("")
  return initials || "CS"
}

export function formatFee(fee: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(fee)
}

export function formatPaymentAmount(amount: number, currency = "usd"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency.toUpperCase(),
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

export function formatCountdown(remainingMs: number): string {
  const totalSeconds = Math.max(0, Math.ceil(remainingMs / 1000))
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
}

export function formatDate(value?: string | null): string {
  if (!value) return "—"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "—"
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date)
}

/** Parses a YYYY-MM-DD string as a local calendar date (no UTC shift). */
export function parseDateOnly(value?: string | null): Date | null {
  if (!value) return null
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return null
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(year, month - 1, day)
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null
  }
  return date
}

export function toDateInputValue(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

export function todayDateString(): string {
  return toDateInputValue(new Date())
}

export function addDaysToDateString(value: string, days: number): string {
  const date = parseDateOnly(value)
  if (!date) return value
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)
  return toDateInputValue(next)
}

export function formatDateOnly(
  value?: string | null,
  options: { weekday?: boolean; year?: boolean; shortMonth?: boolean } = {}
): string {
  const date = parseDateOnly(value)
  if (!date) return "—"
  return new Intl.DateTimeFormat("en-US", {
    weekday: options.weekday ? "short" : undefined,
    month: options.shortMonth ? "short" : "short",
    day: "numeric",
    year: options.year === false ? undefined : "numeric",
  }).format(date)
}

export function formatTimeLabel(value?: string | null): string {
  if (!value) return "—"
  const match = /^(\d{2}):(\d{2})$/.exec(value)
  if (!match) return value
  const hours = Number(match[1])
  const minutes = match[2]
  const date = new Date(2000, 0, 1, hours, Number(minutes))
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(date)
}

export function formatTimeRange(startTime?: string | null, endTime?: string | null): string {
  if (!startTime || !endTime) return "—"
  return `${formatTimeLabel(startTime)} – ${formatTimeLabel(endTime)}`
}

export function formatDateTime(value?: string | null): string {
  if (!value) return "—"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "—"
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date)
}

export const CONSULTATION_MODE_LABELS: Record<ConsultationMode, string> = {
  "in-person": "In-person",
  online: "Online",
}

export const VERIFICATION_STATUS_LABELS: Record<VerificationStatus, string> = {
  pending: "Pending review",
  approved: "Approved",
  rejected: "Rejected",
  suspended: "Suspended",
}

export const SLOT_STATUS_LABELS: Record<SlotStatus, string> = {
  available: "Available",
  booked: "Booked",
  blocked: "Blocked",
}

export const APPOINTMENT_STATUS_LABELS: Record<AppointmentStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  "in-progress": "In progress",
  completed: "Completed",
  cancelled: "Cancelled",
  "no-show": "No-show",
}

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  unpaid: "Unpaid",
  paid: "Paid",
  failed: "Failed",
  expired: "Expired",
}
