import type { TrendGranularity } from "@/types/analytics"

export const MAX_ANALYTICS_RANGE_DAYS = 366

function parseDateParts(
  value: string
): { year: number; month: number; day: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return null
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(Date.UTC(year, month - 1, day))
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null
  }
  return { year, month, day }
}

export function utcDateString(date: Date): string {
  return date.toISOString().slice(0, 10)
}

export function utcTodayString(): string {
  return utcDateString(new Date())
}

export function addUtcDays(dateString: string, days: number): string {
  const parts = parseDateParts(dateString)
  if (!parts) return dateString
  const date = new Date(Date.UTC(parts.year, parts.month - 1, parts.day + days))
  return utcDateString(date)
}

export function inclusiveUtcDaySpan(
  from: string,
  to: string
): number | null {
  const fromParts = parseDateParts(from)
  const toParts = parseDateParts(to)
  if (!fromParts || !toParts) return null
  const fromMs = Date.UTC(fromParts.year, fromParts.month - 1, fromParts.day)
  const toMs = Date.UTC(toParts.year, toParts.month - 1, toParts.day)
  return Math.round((toMs - fromMs) / 86_400_000) + 1
}

export function validateCustomAnalyticsRange(
  from: string,
  to: string
): string | null {
  if (!from || !to) return "Select both a start and an end date."
  if (!parseDateParts(from) || !parseDateParts(to)) {
    return "Enter valid dates in YYYY-MM-DD format."
  }
  const days = inclusiveUtcDaySpan(from, to)
  if (days === null) return "Enter valid dates in YYYY-MM-DD format."
  if (days < 1) return "The end date must be on or after the start date."
  if (days > MAX_ANALYTICS_RANGE_DAYS) {
    return `Custom range cannot exceed ${MAX_ANALYTICS_RANGE_DAYS} days.`
  }
  return null
}

export function formatAnalyticsPercent(value: number): string {
  if (!Number.isFinite(value)) return "0%"
  const rounded = Math.round(value * 10) / 10
  return `${Number.isInteger(rounded) ? rounded.toFixed(0) : rounded.toFixed(1)}%`
}

export function formatCompactCurrency(
  value: number,
  currency = "usd"
): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency.toUpperCase(),
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value)
}

export function formatAxisNumber(value: number): string {
  if (Number.isInteger(value)) return String(value)
  return value.toFixed(1)
}

export function formatTrendBucket(
  bucket: string,
  granularity: TrendGranularity
): string {
  if (granularity === "month") {
    const [year, month] = bucket.split("-").map(Number)
    if (!year || !month) return bucket
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      year: "2-digit",
      timeZone: "UTC",
    }).format(new Date(Date.UTC(year, month - 1, 1)))
  }
  const parts = parseDateParts(bucket)
  if (!parts) return bucket
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(parts.year, parts.month - 1, parts.day)))
}
