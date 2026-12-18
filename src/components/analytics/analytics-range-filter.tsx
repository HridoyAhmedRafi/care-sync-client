"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  addUtcDays,
  utcTodayString,
  validateCustomAnalyticsRange,
} from "@/lib/analytics-format"
import { formatDateOnly } from "@/lib/format"
import type {
  AnalyticsRangeInfo,
  AnalyticsRangePreset,
  AnalyticsRangeQuery,
} from "@/types/analytics"
import { cn } from "cn"
import { CalendarRange } from "lucide-react"
import { useState } from "react"

const PRESETS: Array<{ value: AnalyticsRangePreset; label: string }> = [
  { value: "today", label: "Today" },
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
  { value: "month", label: "This month" },
  { value: "year", label: "This year" },
  { value: "custom", label: "Custom range" },
]

interface AnalyticsRangeFilterProps {
  value: AnalyticsRangeQuery
  rangeInfo?: AnalyticsRangeInfo | null
  onChange: (next: AnalyticsRangeQuery) => void
  className?: string
}

export function AnalyticsRangeFilter({
  value,
  rangeInfo,
  onChange,
  className,
}: AnalyticsRangeFilterProps) {
  const [customFrom, setCustomFrom] = useState(
    value.range === "custom" ? (value.from ?? "") : ""
  )
  const [customTo, setCustomTo] = useState(
    value.range === "custom" ? (value.to ?? "") : ""
  )

  const isCustom = value.range === "custom"
  const customError = isCustom
    ? validateCustomAnalyticsRange(customFrom, customTo)
    : null

  const selectPreset = (preset: AnalyticsRangePreset) => {
    if (preset === "custom") {
      if (isCustom) return
      const fallbackTo = utcTodayString()
      const from = rangeInfo?.from ?? addUtcDays(fallbackTo, -29)
      const to = rangeInfo?.to ?? fallbackTo
      setCustomFrom(from)
      setCustomTo(to)
      if (validateCustomAnalyticsRange(from, to)) return
      onChange({ range: "custom", from, to })
      return
    }
    onChange({ range: preset })
  }

  const applyCustomRange = () => {
    if (customError) return
    onChange({ range: "custom", from: customFrom, to: customTo })
  }

  return (
    <Card className={cn("rounded-3xl", className)}>
      <CardContent className="space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary-strong">
              <CalendarRange className="size-4.5" />
            </span>
            <div>
              <p className="text-sm font-bold text-foreground">Date range</p>
              <p className="text-xs text-muted-foreground">
                Presets resolve in UTC calendar days. This month and This year
                include upcoming appointments in the current period.
              </p>
            </div>
          </div>
          {rangeInfo ? (
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <span>
                Showing{" "}
                <span className="font-semibold text-foreground">
                  {formatDateOnly(rangeInfo.from)}
                </span>{" "}
                –{" "}
                <span className="font-semibold text-foreground">
                  {formatDateOnly(rangeInfo.to)}
                </span>{" "}
                · {rangeInfo.days} day{rangeInfo.days === 1 ? "" : "s"} ·{" "}
                {rangeInfo.granularity === "day" ? "daily" : "monthly"} trend
              </span>
              <Badge variant="outline" className="font-medium">
                {rangeInfo.timezone}
              </Badge>
            </div>
          ) : null}
        </div>

        <div
          role="group"
          aria-label="Analytics date range presets"
          className="flex flex-wrap gap-2"
        >
          {PRESETS.map((preset) => {
            const active = value.range === preset.value
            return (
              <Button
                key={preset.value}
                type="button"
                size="sm"
                variant={active ? "default" : "outline"}
                aria-pressed={active}
                onClick={() => selectPreset(preset.value)}
              >
                {preset.label}
              </Button>
            )
          })}
        </div>

        {isCustom ? (
          <div className="space-y-2 rounded-2xl border border-border/70 bg-muted/25 p-3.5">
            <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
              <div className="space-y-1.5">
                <Label htmlFor="analytics-range-from">From</Label>
                <Input
                  id="analytics-range-from"
                  type="date"
                  value={customFrom}
                  max={customTo || undefined}
                  onChange={(event) => setCustomFrom(event.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="analytics-range-to">To</Label>
                <Input
                  id="analytics-range-to"
                  type="date"
                  value={customTo}
                  min={customFrom || undefined}
                  onChange={(event) => setCustomTo(event.target.value)}
                />
              </div>
              <Button
                type="button"
                onClick={applyCustomRange}
                disabled={Boolean(customError)}
              >
                Apply range
              </Button>
            </div>
            {customError ? (
              <p role="alert" className="text-xs font-medium text-destructive">
                {customError}
              </p>
            ) : (
              <p className="text-xs text-muted-foreground">
                Up to 366 days. Appointment metrics use the appointment date;
                revenue uses the successful payment date.
              </p>
            )}
          </div>
        ) : null}

      </CardContent>
    </Card>
  )
}
