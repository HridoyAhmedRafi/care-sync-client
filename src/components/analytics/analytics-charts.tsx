"use client"

import {
  formatTrendBucket,
  formatAxisNumber,
} from "@/lib/analytics-format"
import { APPOINTMENT_STATUS_LABELS } from "@/lib/format"
import type { AppointmentStatus } from "@/types/appointments"
import type {
  StatusCountItem,
  TrendGranularity,
} from "@/types/analytics"
import { cn } from "cn"

export interface TrendChartPoint {
  bucket: string
  value: number
}

interface TrendBarChartProps {
  points: TrendChartPoint[]
  granularity: TrendGranularity
  formatValue: (value: number) => string
  formatAxisValue?: (value: number) => string
  tone?: "appointments" | "revenue"
  ariaLabel: string
  emptyTitle?: string
  emptyDescription?: string
  className?: string
}

const CHART_WIDTH = 640
const CHART_HEIGHT = 220
const CHART_MARGIN = { top: 16, right: 12, bottom: 30, left: 50 }

function getNiceMax(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 0
  const magnitude = 10 ** Math.floor(Math.log10(value))
  const normalized = value / magnitude
  let nice: number
  if (normalized <= 1) nice = 1
  else if (normalized <= 1.2) nice = 1.2
  else if (normalized <= 1.5) nice = 1.5
  else if (normalized <= 2) nice = 2
  else if (normalized <= 2.5) nice = 2.5
  else if (normalized <= 3) nice = 3
  else if (normalized <= 4) nice = 4
  else if (normalized <= 5) nice = 5
  else if (normalized <= 6) nice = 6
  else if (normalized <= 8) nice = 8
  else nice = 10
  return nice * magnitude
}

function getLabelIndices(count: number): Set<number> {
  const indices = new Set<number>()
  if (count <= 0) return indices
  if (count <= 8) {
    for (let index = 0; index < count; index += 1) indices.add(index)
    return indices
  }
  indices.add(0)
  const step = Math.ceil((count - 1) / 6)
  for (let index = step; index < count - 1; index += step) {
    indices.add(index)
  }
  indices.add(count - 1)
  return indices
}

export function TrendBarChart({
  points,
  granularity,
  formatValue,
  formatAxisValue = formatAxisNumber,
  tone = "appointments",
  ariaLabel,
  emptyTitle = "No activity in this range",
  emptyDescription = "Try a different date range to see trends.",
  className,
}: TrendBarChartProps) {
  const maxValue = points.reduce(
    (current, point) => Math.max(current, point.value),
    0
  )

  if (!Number.isFinite(maxValue) || maxValue <= 0) {
    return (
      <div
        role="status"
        className={cn(
          "flex h-56 flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border/70 bg-muted/20 px-4 text-center",
          className
        )}
      >
        <p className="text-sm font-semibold text-foreground">{emptyTitle}</p>
        <p className="text-xs text-muted-foreground">{emptyDescription}</p>
      </div>
    )
  }

  const niceMax = getNiceMax(maxValue)
  const plotWidth = CHART_WIDTH - CHART_MARGIN.left - CHART_MARGIN.right
  const plotHeight = CHART_HEIGHT - CHART_MARGIN.top - CHART_MARGIN.bottom
  const slotWidth = points.length > 0 ? plotWidth / points.length : plotWidth
  const barWidth = Math.max(3, Math.min(26, slotWidth * 0.62))
  const labelIndices = getLabelIndices(points.length)
  const yTicks = [0, niceMax / 2, niceMax]
  const barFill = tone === "revenue" ? "var(--chart-3)" : "var(--chart-1)"

  return (
    <div className={cn("w-full", className)}>
      <svg
        viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
        className="h-auto w-full"
        role="img"
        aria-label={ariaLabel}
      >
        {yTicks.map((tick) => {
          const y =
            CHART_MARGIN.top + plotHeight - (tick / niceMax) * plotHeight
          return (
            <g key={tick}>
              <line
                x1={CHART_MARGIN.left}
                x2={CHART_WIDTH - CHART_MARGIN.right}
                y1={y}
                y2={y}
                className="text-border"
                stroke="currentColor"
                strokeWidth={1}
                strokeDasharray={tick === 0 ? undefined : "4 5"}
                opacity={tick === 0 ? 0.9 : 0.55}
              />
              <text
                x={CHART_MARGIN.left - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-muted-foreground"
                fontSize={11}
              >
                {formatAxisValue(tick)}
              </text>
            </g>
          )
        })}

        {points.map((point, index) => {
          const height = (point.value / niceMax) * plotHeight
          const x =
            CHART_MARGIN.left + index * slotWidth + (slotWidth - barWidth) / 2
          const y = CHART_MARGIN.top + plotHeight - height
          return (
            <g key={point.bucket}>
              {point.value > 0 ? (
                <rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={Math.max(height, 1.5)}
                  rx={Math.min(4, barWidth / 2)}
                  fill={barFill}
                  opacity={0.92}
                >
                  <title>
                    {`${formatTrendBucket(point.bucket, granularity)}: ${formatValue(point.value)}`}
                  </title>
                </rect>
              ) : null}
              {labelIndices.has(index) ? (
                <text
                  x={CHART_MARGIN.left + index * slotWidth + slotWidth / 2}
                  y={CHART_HEIGHT - 8}
                  textAnchor="middle"
                  className="fill-muted-foreground"
                  fontSize={11}
                >
                  {formatTrendBucket(point.bucket, granularity)}
                </text>
              ) : null}
            </g>
          )
        })}
      </svg>
    </div>
  )
}

const STATUS_COLORS: Record<AppointmentStatus, string> = {
  pending: "var(--warning)",
  confirmed: "var(--info)",
  "in-progress": "var(--chart-5)",
  completed: "var(--success)",
  cancelled: "var(--destructive)",
  "no-show": "var(--muted-foreground)",
}

export function StatusDonut({ items }: { items: StatusCountItem[] }) {
  const total = items.reduce((sum, item) => sum + item.count, 0)
  let cursor = 0
  const segments = items
    .filter((item) => item.count > 0)
    .map((item) => {
      const start = total > 0 ? (cursor / total) * 100 : 0
      cursor += item.count
      const end = total > 0 ? (cursor / total) * 100 : 0
      return `${STATUS_COLORS[item.status]} ${start.toFixed(2)}% ${end.toFixed(2)}%`
    })
  const background =
    total > 0
      ? `conic-gradient(${segments.join(", ")})`
      : "conic-gradient(var(--muted) 0% 100%)"
  const ariaLabel = `Appointment status distribution: ${items
    .map((item) => `${APPOINTMENT_STATUS_LABELS[item.status]} ${item.count}`)
    .join(", ")}`

  return (
    <div className="flex w-full min-w-0 flex-col items-center gap-5 sm:flex-row sm:items-center">
      <div
        role="img"
        aria-label={ariaLabel}
        className="relative inline-flex size-40 shrink-0 items-center justify-center rounded-full"
        style={{ background }}
      >
        <div className="flex size-24 flex-col items-center justify-center rounded-full bg-card shadow-inner">
          <span className="text-2xl font-extrabold tracking-tight text-foreground">
            {total}
          </span>
          <span className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase">
            Appointments
          </span>
        </div>
      </div>
      <ul className="grid w-full min-w-0 flex-1 grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        {items.map((item) => {
          const share =
            total > 0 ? Math.round((item.count / total) * 100) : 0
          return (
            <li
              key={item.status}
              className="flex min-w-0 items-center justify-between gap-2 rounded-xl border border-border/60 bg-muted/20 px-2.5 py-2"
            >
              <span className="flex min-w-0 flex-1 items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <span
                  aria-hidden="true"
                  className="size-2.5 shrink-0 rounded-full"
                  style={{ background: STATUS_COLORS[item.status] }}
                />
                <span className="min-w-0 break-words leading-tight">
                  {APPOINTMENT_STATUS_LABELS[item.status]}
                </span>
              </span>
              <span className="flex shrink-0 items-baseline gap-1 whitespace-nowrap text-right text-xs font-bold tabular-nums text-foreground">
                {item.count}
                {total > 0 ? (
                  <span className="font-medium text-muted-foreground">
                    {share}%
                  </span>
                ) : null}
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
